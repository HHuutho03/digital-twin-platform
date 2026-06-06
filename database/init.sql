-- =========================================================================
-- KHỞI TẠO CƠ SỞ DỮ LIỆU CHO HỆ THỐNG DIGITAL TWIN NHÀ MÁY STARGLOBAL 3D
-- =========================================================================

-- Sử dụng CSDL được tạo bởi cấu hình môi trường Docker Compose
USE sg3d_digital_twin;

-- 1. BẢNG FACTORIES (Nhà máy)
CREATE TABLE IF NOT EXISTS factories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL COMMENT 'Tên nhà máy',
    location VARCHAR(255) NULL COMMENT 'Địa chỉ vật lý',
    description TEXT NULL COMMENT 'Mô tả chung về nhà máy',
    model_3d_url VARCHAR(255) NULL COMMENT 'Đường dẫn asset mô hình 3D tổng thể',
    thumbnail_url VARCHAR(255) NULL COMMENT 'Ảnh đại diện nhà máy trên dashboard',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_factory_name (name)
) ENGINE=InnoDB;

-- 2. BẢNG WORKSHOPS (Phân xưởng)
CREATE TABLE IF NOT EXISTS workshops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    factory_id INT NOT NULL COMMENT 'Liên kết với nhà máy',
    name VARCHAR(255) NOT NULL COMMENT 'Tên phân xưởng',
    layout_config JSON NULL COMMENT 'Lưu cấu hình 3D/360, camera, hotspots, liên kết không gian',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_workshops_factories FOREIGN KEY (factory_id) 
        REFERENCES factories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. BẢNG USERS (Người dùng hệ thống)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workshop_id INT NULL COMMENT 'Phân xưởng gán cho kỹ sư/operator trực trực tiếp',
    username VARCHAR(100) NOT NULL UNIQUE COMMENT 'Tên tài khoản',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT 'Email nhận cảnh báo',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Mật khẩu băm an toàn (bcrypt)',
    role ENUM('ADMIN', 'MANAGER', 'TECHNICIAN', 'OPERATOR', 'VIEWER') NOT NULL COMMENT 'Quyền hạn',
    is_active TINYINT DEFAULT 1 COMMENT 'Trạng thái hoạt động (1: Active, 0: Blocked)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_workshops FOREIGN KEY (workshop_id) 
        REFERENCES workshops(id) ON DELETE SET NULL,
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 4. BẢNG ASSETS (Máy móc & Thiết bị)
CREATE TABLE IF NOT EXISTS assets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workshop_id INT NOT NULL COMMENT 'Thuộc phân xưởng nào',
    name VARCHAR(255) NOT NULL COMMENT 'Tên máy móc',
    type VARCHAR(100) NOT NULL COMMENT 'Loại máy (CNC, Robot Arm, Conveyor...)',
    specs JSON NULL COMMENT 'Cấu hình thông số kỹ thuật động của máy',
    installation_date DATE NULL COMMENT 'Ngày lắp đặt',
    status ENUM('RUNNING', 'STOPPED', 'MAINTENANCE', 'ERROR') DEFAULT 'STOPPED' COMMENT 'Trạng thái máy',
    position_3d VARCHAR(100) NULL COMMENT 'Tọa độ X,Y,Z dạng string trong scene 3D',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_assets_workshops FOREIGN KEY (workshop_id) 
        REFERENCES workshops(id) ON DELETE CASCADE,
    INDEX idx_assets_type (type),
    INDEX idx_assets_status (status)
) ENGINE=InnoDB;

-- 5. BẢNG IOT_DEVICES (Thiết bị / Gateway IoT)
CREATE TABLE IF NOT EXISTS iot_devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL COMMENT 'Gắn với máy móc nào',
    device_token VARCHAR(255) NOT NULL UNIQUE COMMENT 'Token bảo mật dùng để authenticate gửi IoT',
    protocol ENUM('MQTT', 'HTTP', 'COAP', 'OPCUA') DEFAULT 'MQTT' COMMENT 'Giao thức',
    status ENUM('ONLINE', 'OFFLINE', 'FAULT') DEFAULT 'OFFLINE' COMMENT 'Trạng thái kết nối',
    last_seen DATETIME NULL COMMENT 'Ping cuối từ thiết bị',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_iot_devices_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE,
    INDEX idx_iot_device_status (status)
) ENGINE=InnoDB;

-- 6. BẢNG TELEMETRY_DATA (Time-series Log của Cảm biến IoT)
CREATE TABLE IF NOT EXISTS telemetry_data (
    id BIGINT NOT NULL COMMENT 'ID tự tăng logic',
    device_id INT NOT NULL COMMENT 'Thiết bị gửi dữ liệu (Logical FK)',
    attribute VARCHAR(100) NOT NULL COMMENT 'Tên thông số đo (temperature, vibration...)',
    value FLOAT NOT NULL COMMENT 'Giá trị đo được',
    unit VARCHAR(50) NOT NULL COMMENT 'Đơn vị đo',
    timestamp DATETIME NOT NULL COMMENT 'Thời gian cảm biến gửi dữ liệu',
    PRIMARY KEY (id, timestamp)
) ENGINE=InnoDB
PARTITION BY RANGE (TO_DAYS(timestamp)) (
    PARTITION p2026_06 VALUES LESS THAN (TO_DAYS('2026-07-01')),
    PARTITION p2026_07 VALUES LESS THAN (TO_DAYS('2026-08-01')),
    PARTITION p2026_08 VALUES LESS THAN (TO_DAYS('2026-09-01')),
    PARTITION p_future VALUES LESS THAN MAXVALUE
);

CREATE INDEX idx_telemetry_device_time ON telemetry_data (device_id, timestamp);

-- 7. BẢNG ALERTS (Nhật ký Cảnh báo IoT)
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL COMMENT 'Máy xảy ra sự cố',
    device_id INT NOT NULL COMMENT 'Thiết bị cảm biến cảnh báo',
    attribute VARCHAR(100) NOT NULL COMMENT 'Chỉ số đo vượt ngưỡng',
    threshold_value FLOAT NOT NULL COMMENT 'Ngưỡng an toàn tối đa/tối thiểu cấu hình',
    actual_value FLOAT NOT NULL COMMENT 'Giá trị thực tế gây lỗi',
    severity ENUM('WARNING', 'CRITICAL') NOT NULL COMMENT 'Mức độ nghiêm trọng',
    status ENUM('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED') DEFAULT 'ACTIVE' COMMENT 'Trạng thái xử lý',
    triggered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL,
    CONSTRAINT fk_alerts_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE,
    CONSTRAINT fk_alerts_iot_devices FOREIGN KEY (device_id) 
        REFERENCES iot_devices(id) ON DELETE CASCADE,
    INDEX idx_alerts_status (status),
    INDEX idx_alerts_severity (severity)
) ENGINE=InnoDB;

-- 8. BẢNG MAINTENANCE_TICKETS (Phiếu sự cố / Sửa chữa)
CREATE TABLE IF NOT EXISTS maintenance_tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL COMMENT 'Thiết bị cần bảo trì',
    created_by INT NOT NULL COMMENT 'Người báo cáo sự cố (Operator hoặc Admin)',
    assigned_to INT NULL COMMENT 'Kỹ thuật viên phụ trách sửa chữa',
    ticket_type ENUM('PREVENTIVE', 'BREAKDOWN') DEFAULT 'BREAKDOWN' COMMENT 'Định kỳ hay Đột xuất',
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM' COMMENT 'Độ ưu tiên',
    status ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED') DEFAULT 'OPEN' COMMENT 'Trạng thái ticket',
    description TEXT NULL COMMENT 'Chi tiết hiện tượng lỗi',
    resolution_note TEXT NULL COMMENT 'Nhật ký khắc phục sự cố',
    image_url VARCHAR(255) NULL COMMENT 'Ảnh hiện trường / kết quả sửa chữa',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tickets_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_created_by FOREIGN KEY (created_by) 
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_assigned_to FOREIGN KEY (assigned_to) 
        REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_tickets_status (status),
    INDEX idx_tickets_priority (priority)
) ENGINE=InnoDB;

-- 9. BẢNG MAINTENANCE_SCHEDULES (Kế hoạch bảo trì định kỳ)
CREATE TABLE IF NOT EXISTS maintenance_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL COMMENT 'Thiết bị cần lập lịch',
    title VARCHAR(255) NOT NULL COMMENT 'Nội dung bảo trì định kỳ',
    description TEXT NULL COMMENT 'Chi tiết các bước thực hiện',
    interval_days INT NOT NULL COMMENT 'Chu kỳ bảo trì tính bằng ngày',
    next_due_date DATE NOT NULL COMMENT 'Ngày đến hạn tiếp theo',
    last_done_date DATE NULL COMMENT 'Ngày hoàn thành gần nhất',
    status ENUM('ACTIVE', 'PAUSED', 'OVERDUE') DEFAULT 'ACTIVE' COMMENT 'Trạng thái lịch',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_schedules_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE,
    INDEX idx_schedules_due_date (next_due_date)
) ENGINE=InnoDB;


-- =========================================================================
-- SEED DỮ LIỆU MẪU (Mock Data)
-- =========================================================================

-- 1. Thêm Nhà máy mẫu
INSERT INTO factories (id, name, location, description, model_3d_url, thumbnail_url) VALUES
(1, 'Nhà máy Thông minh StarGlobal 3D', 'Lô E2a-II, Khu Công nghệ cao, TP. Thủ Đức, TP. Hồ Chí Minh', 'Nhà máy tiên phong số hóa Digital Twin 3D/360° tích hợp IoT thời gian thực.', '/assets/models/factory_layout.glb', '/assets/images/factory_thumbnail.jpg');

-- 2. Thêm Phân xưởng mẫu
INSERT INTO workshops (id, factory_id, name, layout_config) VALUES
(1, 1, 'Phân xưởng Gia công CNC & Robot', 
 '{"camera": {"position": [0, 15, 20], "target": [0, 0, 0]}, "panoramas": [{"id": "pano_01", "name": "Khu máy CNC", "path": "/assets/panoramas/pano_cnc.jpg", "position": [-3, 1, -2]}, {"id": "pano_02", "name": "Khu ráp Robot", "path": "/assets/panoramas/pano_robot.jpg", "position": [0, 1, -1]}]}');

-- 3. Thêm Người dùng mẫu
-- Password hash ứng với: 'admin123', 'tech123', 'operator123', 'viewer123'
INSERT INTO users (id, workshop_id, username, email, password_hash, role, is_active) VALUES
(1, 1, 'admin', 'admin@starglobal3d.com', '$2b$10$wB50x2sXU943MhJ1xH9BzeM/H0f3y64s8g3187F6dZ4F57g651d8y', 'ADMIN', 1),
(2, 1, 'tech_nam', 'nam.nguyen@starglobal3d.com', '$2b$10$wB50x2sXU943MhJ1xH9BzeM/H0f3y64s8g3187F6dZ4F57g651d8y', 'TECHNICIAN', 1),
(3, 1, 'operator_vy', 'vy.tran@starglobal3d.com', '$2b$10$wB50x2sXU943MhJ1xH9BzeM/H0f3y64s8g3187F6dZ4F57g651d8y', 'OPERATOR', 1),
(4, 1, 'viewer_guest', 'guest@starglobal3d.com', '$2b$10$wB50x2sXU943MhJ1xH9BzeM/H0f3y64s8g3187F6dZ4F57g651d8y', 'VIEWER', 1);

-- 4. Thêm Máy móc mẫu (Assets)
INSERT INTO assets (id, workshop_id, name, type, specs, installation_date, status, position_3d) VALUES
(1, 1, 'Máy Phay CNC Haas VF-2', 'CNC', '{"max_speed": 10000, "axes": 3, "power_kw": 22.4}', '2024-01-15', 'RUNNING', '-4, 0.5, -2'),
(2, 1, 'Cánh tay Robot Fanuc M-20iB', 'ROBOT_ARM', '{"payload_kg": 20, "reach_mm": 1811, "axes": 6}', '2024-05-10', 'RUNNING', '0, 0.8, -1'),
(3, 1, 'Băng chuyền Đóng gói Conveyor X1', 'CONVEYOR', '{"max_load_kg": 500, "speed_ms": 1.5, "length_m": 12}', '2024-03-20', 'RUNNING', '4, 0.2, 2');

-- 5. Thêm Thiết bị IoT mẫu
INSERT INTO iot_devices (id, asset_id, device_token, protocol, status, last_seen) VALUES
(1, 1, 'token_cnc_haas', 'MQTT', 'ONLINE', CURRENT_TIMESTAMP),
(2, 2, 'token_robot_fanuc', 'MQTT', 'ONLINE', CURRENT_TIMESTAMP),
(3, 3, 'token_conveyor_x1', 'MQTT', 'ONLINE', CURRENT_TIMESTAMP);

-- 6. Thêm Lịch bảo trì mẫu
INSERT INTO maintenance_schedules (id, asset_id, title, description, interval_days, next_due_date, last_done_date, status) VALUES
(1, 1, 'Thay dầu trục chính máy Haas VF-2', 'Thực hiện thay dầu thủy lực và bôi trơn trục gia công chính.', 90, '2026-07-15', '2026-04-16', 'ACTIVE'),
(2, 2, 'Kiểm tra độ rơ khớp nối robot Fanuc', 'Kiểm tra độ rơ cơ học của 6 khớp nối chính, bơm mỡ bò chuyên dụng.', 30, '2026-06-25', '2026-05-26', 'ACTIVE');
