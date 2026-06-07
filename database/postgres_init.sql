-- =========================================================================
-- KHỞI TẠO CƠ SỞ DỮ LIỆU CHO HỆ THỐNG DIGITAL TWIN NHÀ MÁY (POSTGRESQL - SUPABASE)
-- =========================================================================

-- 0. TẠO CÁC ENUM CUSTOM CHO POSTGRESQL
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('ADMIN', 'MANAGER', 'TECHNICIAN', 'OPERATOR', 'VIEWER');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'asset_status') THEN
        CREATE TYPE asset_status AS ENUM ('RUNNING', 'STOPPED', 'MAINTENANCE', 'ERROR');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'device_protocol') THEN
        CREATE TYPE device_protocol AS ENUM ('MQTT', 'HTTP', 'COAP', 'OPCUA');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'device_status') THEN
        CREATE TYPE device_status AS ENUM ('ONLINE', 'OFFLINE', 'FAULT');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'severity_level') THEN
        CREATE TYPE severity_level AS ENUM ('WARNING', 'CRITICAL');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'alert_status') THEN
        CREATE TYPE alert_status AS ENUM ('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ticket_type_enum') THEN
        CREATE TYPE ticket_type_enum AS ENUM ('PREVENTIVE', 'BREAKDOWN');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ticket_priority') THEN
        CREATE TYPE ticket_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ticket_status') THEN
        CREATE TYPE ticket_status AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'schedule_status') THEN
        CREATE TYPE schedule_status AS ENUM ('ACTIVE', 'PAUSED', 'OVERDUE');
    END IF;
END $$;

-- Hàm tự động cập nhật cột updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';


-- 1. BẢNG FACTORIES (Nhà máy)
CREATE TABLE IF NOT EXISTS factories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NULL,
    description TEXT NULL,
    model_3d_url VARCHAR(255) NULL,
    thumbnail_url VARCHAR(255) NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE TRIGGER update_factories_updated_at 
BEFORE UPDATE ON factories 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_factory_name ON factories (name);


-- 2. BẢNG WORKSHOPS (Phân xưởng)
CREATE TABLE IF NOT EXISTS workshops (
    id SERIAL PRIMARY KEY,
    factory_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    layout_config JSONB NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_workshops_factories FOREIGN KEY (factory_id) 
        REFERENCES factories(id) ON DELETE CASCADE
);

CREATE OR REPLACE TRIGGER update_workshops_updated_at 
BEFORE UPDATE ON workshops 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();


-- 3. BẢNG USERS (Người dùng hệ thống)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    workshop_id INT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    is_active SMALLINT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_workshops FOREIGN KEY (workshop_id) 
        REFERENCES workshops(id) ON DELETE SET NULL
);

CREATE OR REPLACE TRIGGER update_users_updated_at 
BEFORE UPDATE ON users 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);


-- 4. BẢNG ASSETS (Máy móc & Thiết bị)
CREATE TABLE IF NOT EXISTS assets (
    id SERIAL PRIMARY KEY,
    workshop_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    specs JSONB NULL,
    installation_date DATE NULL,
    status asset_status DEFAULT 'STOPPED',
    position_3d VARCHAR(100) NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_assets_workshops FOREIGN KEY (workshop_id) 
        REFERENCES workshops(id) ON DELETE CASCADE
);

CREATE OR REPLACE TRIGGER update_assets_updated_at 
BEFORE UPDATE ON assets 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_assets_type ON assets (type);
CREATE INDEX IF NOT EXISTS idx_assets_status ON assets (status);


-- 5. BẢNG IOT_DEVICES (Thiết bị / Gateway IoT)
CREATE TABLE IF NOT EXISTS iot_devices (
    id SERIAL PRIMARY KEY,
    asset_id INT NOT NULL,
    device_token VARCHAR(255) NOT NULL UNIQUE,
    protocol device_protocol DEFAULT 'MQTT',
    status device_status DEFAULT 'OFFLINE',
    last_seen TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_iot_devices_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE
);

CREATE OR REPLACE TRIGGER update_iot_devices_updated_at 
BEFORE UPDATE ON iot_devices 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_iot_device_status ON iot_devices (status);


-- 6. BẢNG TELEMETRY_DATA (Time-series Log của Cảm biến IoT)
CREATE TABLE IF NOT EXISTS telemetry_data (
    id BIGINT NOT NULL,
    device_id INT NOT NULL,
    attribute VARCHAR(100) NOT NULL,
    value FLOAT NOT NULL,
    unit VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (id, timestamp)
) PARTITION BY RANGE (timestamp);

CREATE INDEX IF NOT EXISTS idx_telemetry_device_time ON telemetry_data (device_id, timestamp);

-- Phân vùng dữ liệu (Partitions)
CREATE TABLE IF NOT EXISTS telemetry_data_p2026_06 PARTITION OF telemetry_data
    FOR VALUES FROM ('2026-06-01 00:00:00+00') TO ('2026-07-01 00:00:00+00');

CREATE TABLE IF NOT EXISTS telemetry_data_p2026_07 PARTITION OF telemetry_data
    FOR VALUES FROM ('2026-07-01 00:00:00+00') TO ('2026-08-01 00:00:00+00');

CREATE TABLE IF NOT EXISTS telemetry_data_p2026_08 PARTITION OF telemetry_data
    FOR VALUES FROM ('2026-08-01 00:00:00+00') TO ('2026-09-01 00:00:00+00');

CREATE TABLE IF NOT EXISTS telemetry_data_default PARTITION OF telemetry_data DEFAULT;


-- 7. BẢNG ALERTS (Nhật ký Cảnh báo IoT)
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    asset_id INT NOT NULL,
    device_id INT NOT NULL,
    attribute VARCHAR(100) NOT NULL,
    threshold_value FLOAT NOT NULL,
    actual_value FLOAT NOT NULL,
    severity severity_level NOT NULL,
    status alert_status DEFAULT 'ACTIVE',
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE NULL,
    CONSTRAINT fk_alerts_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE,
    CONSTRAINT fk_alerts_iot_devices FOREIGN KEY (device_id) 
        REFERENCES iot_devices(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts (status);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts (severity);


-- 8. BẢNG MAINTENANCE_TICKETS (Phiếu sự cố / Sửa chữa)
CREATE TABLE IF NOT EXISTS maintenance_tickets (
    id SERIAL PRIMARY KEY,
    asset_id INT NOT NULL,
    created_by INT NOT NULL,
    assigned_to INT NULL,
    ticket_type ticket_type_enum DEFAULT 'BREAKDOWN',
    priority ticket_priority DEFAULT 'MEDIUM',
    status ticket_status DEFAULT 'OPEN',
    description TEXT NULL,
    resolution_note TEXT NULL,
    image_url VARCHAR(255) NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tickets_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_created_by FOREIGN KEY (created_by) 
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_assigned_to FOREIGN KEY (assigned_to) 
        REFERENCES users(id) ON DELETE SET NULL
);

CREATE OR REPLACE TRIGGER update_tickets_updated_at 
BEFORE UPDATE ON maintenance_tickets 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_tickets_status ON maintenance_tickets (status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority ON maintenance_tickets (priority);


-- 9. BẢNG MAINTENANCE_SCHEDULES (Kế hoạch bảo trì định kỳ)
CREATE TABLE IF NOT EXISTS maintenance_schedules (
    id SERIAL PRIMARY KEY,
    asset_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    interval_days INT NOT NULL,
    next_due_date DATE NOT NULL,
    last_done_date DATE NULL,
    status schedule_status DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_schedules_assets FOREIGN KEY (asset_id) 
        REFERENCES assets(id) ON DELETE CASCADE
);

CREATE OR REPLACE TRIGGER update_schedules_updated_at 
BEFORE UPDATE ON maintenance_schedules 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_schedules_due_date ON maintenance_schedules (next_due_date);


-- =========================================================================
-- COMMENT GIẢI THÍCH CHO CÁC CỘT (PostgreSQL comment syntax)
-- =========================================================================
COMMENT ON COLUMN factories.name IS 'Tên nhà máy';
COMMENT ON COLUMN factories.location IS 'Địa chỉ vật lý';
COMMENT ON COLUMN factories.description IS 'Mô tả chung về nhà máy';
COMMENT ON COLUMN factories.model_3d_url IS 'Đường dẫn asset mô hình 3D tổng thể';
COMMENT ON COLUMN factories.thumbnail_url IS 'Ảnh đại diện nhà máy trên dashboard';

COMMENT ON COLUMN workshops.factory_id IS 'Liên kết với nhà máy';
COMMENT ON COLUMN workshops.name IS 'Tên phân xưởng';
COMMENT ON COLUMN workshops.layout_config IS 'Lưu cấu hình 3D/360, camera, hotspots, liên kết không gian';

COMMENT ON COLUMN users.workshop_id IS 'Phân xưởng gán cho kỹ sư/operator trực trực tiếp';
COMMENT ON COLUMN users.username IS 'Tên tài khoản';
COMMENT ON COLUMN users.email IS 'Email nhận cảnh báo';
COMMENT ON COLUMN users.password_hash IS 'Mật khẩu băm an toàn (bcrypt)';
COMMENT ON COLUMN users.role IS 'Quyền hạn';
COMMENT ON COLUMN users.is_active IS 'Trạng thái hoạt động (1: Active, 0: Blocked)';

COMMENT ON COLUMN assets.workshop_id IS 'Thuộc phân xưởng nào';
COMMENT ON COLUMN assets.name IS 'Tên máy móc';
COMMENT ON COLUMN assets.type IS 'Loại máy (CNC, Robot Arm, Conveyor...)';
COMMENT ON COLUMN assets.specs IS 'Cấu hình thông số kỹ thuật động của máy';
COMMENT ON COLUMN assets.installation_date IS 'Ngày lắp đặt';
COMMENT ON COLUMN assets.status IS 'Trạng thái máy';
COMMENT ON COLUMN assets.position_3d IS 'Tọa độ X,Y,Z dạng string trong scene 3D';

COMMENT ON COLUMN iot_devices.asset_id IS 'Gắn với máy móc nào';
COMMENT ON COLUMN iot_devices.device_token IS 'Token bảo mật dùng để authenticate gửi IoT';
COMMENT ON COLUMN iot_devices.protocol IS 'Giao thức';
COMMENT ON COLUMN iot_devices.status IS 'Trạng thái kết nối';
COMMENT ON COLUMN iot_devices.last_seen IS 'Ping cuối từ thiết bị';

COMMENT ON COLUMN telemetry_data.id IS 'ID tự tăng logic';
COMMENT ON COLUMN telemetry_data.device_id IS 'Thiết bị gửi dữ liệu (Logical FK)';
COMMENT ON COLUMN telemetry_data.attribute IS 'Tên thông số đo (temperature, vibration...)';
COMMENT ON COLUMN telemetry_data.value IS 'Giá trị đo được';
COMMENT ON COLUMN telemetry_data.unit IS 'Đơn vị đo';
COMMENT ON COLUMN telemetry_data.timestamp IS 'Thời gian cảm biến gửi dữ liệu';

COMMENT ON COLUMN alerts.asset_id IS 'Máy xảy ra sự cố';
COMMENT ON COLUMN alerts.device_id IS 'Thiết bị cảm biến cảnh báo';
COMMENT ON COLUMN alerts.attribute IS 'Chỉ số đo vượt ngưỡng';
COMMENT ON COLUMN alerts.threshold_value IS 'Ngưỡng an toàn tối đa/tối thiểu cấu hình';
COMMENT ON COLUMN alerts.actual_value IS 'Giá trị thực tế gây lỗi';
COMMENT ON COLUMN alerts.severity IS 'Mức độ nghiêm trọng';
COMMENT ON COLUMN alerts.status IS 'Trạng thái xử lý';

COMMENT ON COLUMN maintenance_tickets.asset_id IS 'Thiết bị cần bảo trì';
COMMENT ON COLUMN maintenance_tickets.created_by IS 'Người báo cáo sự cố (Operator hoặc Admin)';
COMMENT ON COLUMN maintenance_tickets.assigned_to IS 'Kỹ thuật viên phụ trách sửa chữa';
COMMENT ON COLUMN maintenance_tickets.ticket_type IS 'Định kỳ hay Đột xuất';
COMMENT ON COLUMN maintenance_tickets.priority IS 'Độ ưu tiên';
COMMENT ON COLUMN maintenance_tickets.status IS 'Trạng thái ticket';
COMMENT ON COLUMN maintenance_tickets.description IS 'Chi tiết hiện tượng lỗi';
COMMENT ON COLUMN maintenance_tickets.resolution_note IS 'Nhật ký khắc phục sự cố';
COMMENT ON COLUMN maintenance_tickets.image_url IS 'Ảnh hiện trường / kết quả sửa chữa';

COMMENT ON COLUMN maintenance_schedules.asset_id IS 'Thiết bị cần lập lịch';
COMMENT ON COLUMN maintenance_schedules.title IS 'Nội dung bảo trì định kỳ';
COMMENT ON COLUMN maintenance_schedules.description IS 'Chi tiết các bước thực hiện';
COMMENT ON COLUMN maintenance_schedules.interval_days IS 'Chu kỳ bảo trì tính bằng ngày';
COMMENT ON COLUMN maintenance_schedules.next_due_date IS 'Ngày đến hạn tiếp theo';
COMMENT ON COLUMN maintenance_schedules.last_done_date IS 'Ngày hoàn thành gần nhất';
COMMENT ON COLUMN maintenance_schedules.status IS 'Trạng thái lịch';


-- =========================================================================
-- SEED DỮ LIỆU MẪU (Mock Data)
-- =========================================================================

-- 1. Thêm Nhà máy mẫu
INSERT INTO factories (id, name, location, description, model_3d_url, thumbnail_url) VALUES
(1, 'Nhà máy Thông minh StarGlobal 3D', 'Lô E2a-II, Khu Công nghệ cao, TP. Thủ Đức, TP. Hồ Chí Minh', 'Nhà máy tiên phong số hóa Digital Twin 3D/360° tích hợp IoT thời gian thực.', '/assets/models/factory_layout.glb', '/assets/images/factory_thumbnail.jpg')
ON CONFLICT (id) DO NOTHING;

-- 2. Thêm Phân xưởng mẫu
INSERT INTO workshops (id, factory_id, name, layout_config) VALUES
(1, 1, 'Phân xưởng Gia công CNC & Robot', 
 '{"camera": {"position": [0, 15, 20], "target": [0, 0, 0]}, "panoramas": [{"id": "pano_01", "name": "Khu máy CNC", "path": "/assets/panoramas/pano_cnc.jpg", "position": [-3, 1, -2]}, {"id": "pano_02", "name": "Khu ráp Robot", "path": "/assets/panoramas/pano_robot.jpg", "position": [0, 1, -1]}]}')
ON CONFLICT (id) DO NOTHING;

-- 3. Thêm Người dùng mẫu
-- Password hash ứng với: 'admin123', 'tech123', 'operator123', 'viewer123'
INSERT INTO users (id, workshop_id, username, email, password_hash, role, is_active) VALUES
(1, 1, 'admin', 'admin@starglobal3d.com', '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG', 'ADMIN', 1),
(2, 1, 'tech_nam', 'nam.nguyen@starglobal3d.com', '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG', 'TECHNICIAN', 1),
(3, 1, 'operator_vy', 'vy.tran@starglobal3d.com', '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG', 'OPERATOR', 1),
(4, 1, 'viewer_guest', 'guest@starglobal3d.com', '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG', 'VIEWER', 1)
ON CONFLICT (id) DO NOTHING;

-- 5. Thêm Máy móc mẫu (Assets)
INSERT INTO assets (id, workshop_id, name, type, specs, installation_date, status, position_3d) VALUES
(1, 1, 'Máy Phay CNC Haas VF-2', 'CNC', '{"max_speed": 10000, "axes": 3, "power_kw": 22.4}', '2024-01-15', 'RUNNING', '-4, 0.5, -2'),
(2, 1, 'Cánh tay Robot Fanuc M-20iB', 'ROBOT_ARM', '{"payload_kg": 20, "reach_mm": 1811, "axes": 6}', '2024-05-10', 'RUNNING', '0, 0.8, -1'),
(3, 1, 'Băng chuyền Đóng gói Conveyor X1', 'CONVEYOR', '{"max_load_kg": 500, "speed_ms": 1.5, "length_m": 12}', '2024-03-20', 'RUNNING', '4, 0.2, 2')
ON CONFLICT (id) DO NOTHING;

-- 6. Thêm Thiết bị IoT mẫu
INSERT INTO iot_devices (id, asset_id, device_token, protocol, status, last_seen) VALUES
(1, 1, 'token_cnc_haas', 'MQTT', 'ONLINE', CURRENT_TIMESTAMP),
(2, 2, 'token_robot_fanuc', 'MQTT', 'ONLINE', CURRENT_TIMESTAMP),
(3, 3, 'token_conveyor_x1', 'MQTT', 'ONLINE', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 7. Thêm Lịch bảo trì mẫu
INSERT INTO maintenance_schedules (id, asset_id, title, description, interval_days, next_due_date, last_done_date, status) VALUES
(1, 1, 'Thay dầu trục chính máy Haas VF-2', 'Thực hiện thay dầu thủy lực và bôi trơn trục gia công chính.', 90, '2026-07-15', '2026-04-16', 'ACTIVE'),
(2, 2, 'Kiểm tra độ rơ khớp nối robot Fanuc', 'Kiểm tra độ rơ cơ học của 6 khớp nối chính, bơm mỡ bò chuyên dụng.', 30, '2026-06-25', '2026-05-26', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;


-- Điều chỉnh sequence để tránh xung đột khi chèn bản ghi tự tăng trong tương lai
SELECT setval(pg_get_serial_sequence('factories', 'id'), COALESCE(max(id), 1)) FROM factories;
SELECT setval(pg_get_serial_sequence('workshops', 'id'), COALESCE(max(id), 1)) FROM workshops;
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE(max(id), 1)) FROM users;
SELECT setval(pg_get_serial_sequence('assets', 'id'), COALESCE(max(id), 1)) FROM assets;
SELECT setval(pg_get_serial_sequence('iot_devices', 'id'), COALESCE(max(id), 1)) FROM iot_devices;
SELECT setval(pg_get_serial_sequence('alerts', 'id'), COALESCE(max(id), 1)) FROM alerts;
SELECT setval(pg_get_serial_sequence('maintenance_tickets', 'id'), COALESCE(max(id), 1)) FROM maintenance_tickets;
SELECT setval(pg_get_serial_sequence('maintenance_schedules', 'id'), COALESCE(max(id), 1)) FROM maintenance_schedules;
