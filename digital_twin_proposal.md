# PROPOSAL: NỀN TẢNG DIGITAL TWIN NHÀ MÁY (FACTORY DIGITAL TWIN PLATFORM)

**Kính gửi:** Ban Giám đốc & Phòng Tuyển dụng - Công ty Cổ phần Giải pháp Chuyên gia StarGlobal (StarGlobal 3D)  
**Dự án:** Nền tảng Digital Twin Nhà máy tích hợp IoT Real-time  
**Ứng viên:** Nguyễn Hữu Tiến  
**Vị trí:** Fullstack / Solutions Architect  

---

## MỤC LỤC
1. [Phần I: Phân Tích Yêu Cầu Hệ Thống](#phần-i-phân-tích-yêu-cầu-hệ-thống)
2. [Phần II: Thiết Kế Cơ Sở Dữ Liệu (MariaDB)](#phần-ii-thiết-kế-cơ-sở-dữ-liệu-mariadb)
3. [Phần III: Thiết Kế Tương Tác Người Dùng (Use-Case & User-Flow)](#phần-iii-thiết-kế-tương-tác-người-dùng-use-case--user-flow)
4. [Phần IV: Kiến Trúc Xử Lý Dữ Liệu Real-time & Đồng Bộ 3D](#phần-iv-kiến-trúc-xử-lý-dữ-liệu-real-time--đồng-bộ-3d)
5. [Phần V: Kế Hoạch Triển Khai & Phân Kỳ Dự Án](#phần-v-kế-hoạch-triển-khai--phân-kỳ-dự-án)
6. [Phần VI: Đề Xuất Bổ Sung & Giải Pháp Sáng Tạo Nâng Cao Giá Trị](#phần-vi-đề-xuất-bổ-sung--giải-pháp-sáng-tạo-nâng-cao-giá-trị)

---

## PHẦN I: PHÂN TÍCH YÊU CẦU HỆ THỐNG

Nền tảng **Digital Twin Nhà máy** của StarGlobal 3D hướng tới mục tiêu số hóa không gian vật lý và tích hợp luồng dữ liệu IoT thời gian thực để tạo ra một bản sao kỹ thuật số "sống". Hệ thống giải quyết bài toán tối ưu hóa vận hành, phản ứng nhanh với sự cố và bảo trì chủ động.

### 1. Yêu Cầu Chức Năng (Functional Requirements)
*   **Quản lý Digital Twin Không gian:**
    *   Hỗ trợ mô hình hóa phân cấp đa tầng: Tổng công ty -> Nhà máy -> Phân xưởng -> Vị trí/Khu vực.
    *   Quản lý tài nguyên số hóa: File mô hình 3D (định dạng `.gltf`/`.glb`/`.obj`) và ảnh chụp toàn cảnh 360° độ phân giải cao.
    *   Điều hướng liên mạch: Cho phép người dùng chuyển đổi giữa góc nhìn tổng quan 3D (Birds-eye view) và góc nhìn thực tế ảo 360° (Street-view/Inside-view), tương tác trực tiếp qua các điểm nóng (Hot-spots).
*   **Quản lý Thiết bị & IoT Real-time:**
    *   Đăng ký danh mục thiết bị, gán vị trí tương đối trên tọa độ 3D và tọa độ ảnh 360°.
    *   Thiết lập ánh xạ (Mapping) giữa các tag cảm biến vật lý (Modbus, OPC-UA, MQTT) với các biến số trong cơ sở dữ liệu.
    *   Giám sát trực quan hóa: Hiển thị các thông số đo lường (nhiệt độ, độ rung, tốc độ vòng quay, sản lượng, điện năng, trạng thái máy) trực tiếp đè lên (Overlay) mô hình 3D/360° tại vị trí thực tế của máy.
    *   Cảnh báo thông minh: Đưa ra thông báo ngay lập tức trên UI và qua các kênh (SMS/Email/App) khi thông số vượt ngưỡng (Threshold breach).
*   **Bảo trì & Sự cố (O&M):**
    *   Quản lý lịch bảo trì phòng ngừa (Preventive Maintenance) định kỳ.
    *   Số hóa quy trình xử lý sự cố (Incident Ticketing): Phát hiện cảnh báo -> Tự động/Thủ công tạo ticket -> Giao việc cho kỹ thuật viên -> Kỹ thuật viên cập nhật tiến độ -> Nghiệm thu -> Đóng ticket.
    *   Truy vết lịch sử máy: Nhật ký trạng thái (Uptime/Downtime), lịch sử sửa chữa, thay thế linh kiện.
*   **Báo cáo & Phân tích (Analytics):**
    *   Biểu đồ xu hướng (Trend charts) lịch sử dữ liệu cảm biến.
    *   Báo cáo năng lượng tiêu thụ theo thời gian, theo phân xưởng.
    *   Thống kê chỉ số hiệu suất như hiệu suất sử dụng máy, tỷ lệ lỗi.

### 2. Yêu Cầu Phi Chức Năng (Non-Functional Requirements)
*   **Độ trễ thấp (Low Latency):** Dữ liệu từ cảm biến gửi lên phải được phân phối đến màn hình người dùng trong vòng **< 1 giây** (tốt nhất là < 300ms) đối với các máy móc quan trọng.
*   **Khả năng chịu tải và mở rộng (Scalability):** Hệ thống có khả năng xử lý đồng thời hàng nghìn thông điệp IoT mỗi giây (TPS) từ hàng trăm máy móc mà không làm suy giảm hiệu năng API.
*   **Độ bảo mật cao (Security):** Phân quyền truy cập nghiêm ngặt (RBAC - Role-Based Access Control). Dữ liệu truyền tải IoT phải được mã hóa (TLS/SSL) tránh can thiệp và giả mạo dữ liệu.
*   **Khả năng tương thích tốt (Compatibility):** Frontend Next.js chạy mượt mà trên cả trình duyệt máy tính, máy tính bảng và điện thoại di động của công nhân/kỹ sư tại hiện trường.

---

## PHẦN II: THIẾT KẾ CƠ SỞ DỮ LIỆU (MARIADB)

Hệ thống sử dụng **MariaDB** làm cơ sở dữ liệu quan hệ chính để lưu trữ cấu hình, thông tin thiết bị, người dùng, lịch trình bảo trì và sự cố nhằm đảm bảo tính nhất quán dữ liệu (ACID). Đối với dữ liệu IoT chuỗi thời gian (Time-series), chúng ta áp dụng cơ chế tối ưu hóa phân vùng bảng và cache đệm để tránh hiện tượng nghẽn cổ chai ghi (Write bottleneck).

### 1. Sơ đồ Quan hệ Thực thể (ERD Diagram)

```mermaid
erDiagram
    USERS {
        int id PK
        string username
        string password_hash
        string email
        string full_name
        string role
        string status
        timestamp created_at
        timestamp updated_at
    }
    FACTORIES {
        int id PK
        string name
        string address
        string description
        string image_360_path
        timestamp created_at
        timestamp updated_at
    }
    WORKSHOPS {
        int id PK
        int factory_id FK
        string name
        string description
        string model_3d_path
        string image_360_path
        timestamp created_at
        timestamp updated_at
    }
    MACHINES {
        int id PK
        int workshop_id FK
        string code
        string name
        string type
        string status
        double position_x
        double position_y
        double position_z
        date install_date
        date last_maintenance
        timestamp created_at
        timestamp updated_at
    }
    SENSORS {
        int id PK
        int machine_id FK
        string code
        string name
        string type
        string unit
        double min_threshold
        double max_threshold
        string status
        timestamp created_at
        timestamp updated_at
    }
    TELEMETRY_LOGS {
        bigint id PK
        int sensor_id FK
        double value
        timestamp timestamp
    }
    ALERTS {
        int id PK
        int sensor_id FK
        int machine_id FK
        string type
        string severity
        string message
        string status
        timestamp created_at
        timestamp resolved_at
    }
    MAINTENANCE_SCHEDULES {
        int id PK
        int machine_id FK
        int technician_id FK
        string title
        string description
        string frequency
        date scheduled_date
        string status
        timestamp created_at
        timestamp updated_at
    }
    INCIDENT_TICKETS {
        int id PK
        int machine_id FK
        int alert_id FK
        int reported_by FK
        int assigned_to FK
        string title
        string description
        string priority
        string status
        timestamp created_at
        timestamp resolved_at
        timestamp updated_at
    }
    MACHINE_LOGS {
        bigint id PK
        int machine_id FK
        string event_type
        string description
        timestamp timestamp
    }

    FACTORIES ||--o{ WORKSHOPS : "has"
    WORKSHOPS ||--o{ MACHINES : "contains"
    MACHINES ||--o{ SENSORS : "has"
    SENSORS ||--o{ TELEMETRY_LOGS : "logs"
    MACHINES ||--o{ ALERTS : "triggers"
    SENSORS ||--o{ ALERTS : "triggers"
    MACHINES ||--o{ MAINTENANCE_SCHEDULES : "has"
    MACHINES ||--o{ INCIDENT_TICKETS : "has"
    ALERTS ||--o| INCIDENT_TICKETS : "creates"
    MACHINES ||--o{ MACHINE_LOGS : "records"
    USERS ||--o{ MAINTENANCE_SCHEDULES : "performs"
    USERS ||--o{ INCIDENT_TICKETS : "reports_or_assigned"
```

### 2. Mô Tả Chi Tiết Các Bảng & Trường Dữ Liệu (Data Dictionary)

#### Bảng: `users` (Quản lý người dùng hệ thống)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `username` | VARCHAR(50) | UNIQUE, NOT NULL | Tên tài khoản đăng nhập |
| `password_hash` | VARCHAR(255) | NOT NULL | Mật khẩu băm (bcrypt/argon2) |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL | Email liên lạc và nhận cảnh báo |
| `full_name` | VARCHAR(100) | NOT NULL | Họ và tên người dùng |
| `role` | ENUM | NOT NULL | Vai trò: 'ADMIN', 'MANAGER', 'TECHNICIAN', 'OPERATOR', 'VIEWER' |
| `status` | ENUM | DEFAULT 'ACTIVE' | Trạng thái hoạt động: 'ACTIVE', 'INACTIVE' |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời gian tạo tài khoản |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Thời gian cập nhật gần nhất |

#### Bảng: `factories` (Quản lý danh sách nhà máy)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `name` | VARCHAR(100) | NOT NULL | Tên nhà máy (Ví dụ: Nhà máy Thép StarGlobal Quận 9) |
| `address` | VARCHAR(255) | | Địa chỉ vật lý |
| `description` | TEXT | | Mô tả chi tiết |
| `image_360_path` | VARCHAR(255) | | Đường dẫn ảnh 360 độ góc nhìn tổng quan bên ngoài |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày tạo |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Ngày cập nhật |

#### Bảng: `workshops` (Quản lý các phân xưởng thuộc nhà máy)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `factory_id` | INT | FOREIGN KEY -> `factories(id)` | Liên kết với nhà máy |
| `name` | VARCHAR(100) | NOT NULL | Tên phân xưởng (Ví dụ: Phân xưởng Cắt CNC) |
| `description` | TEXT | | Mô tả chi tiết phân xưởng |
| `model_3d_path` | VARCHAR(255) | | Đường dẫn lưu trữ file mô hình 3D (.gltf, .glb) |
| `image_360_path` | VARCHAR(255) | | Đường dẫn ảnh 360 độ của phân xưởng (để tương tác Street-view) |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày tạo |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Ngày cập nhật |

#### Bảng: `machines` (Quản lý máy móc thiết bị)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `workshop_id` | INT | FOREIGN KEY -> `workshops(id)` | Thuộc phân xưởng nào |
| `code` | VARCHAR(50) | UNIQUE, NOT NULL | Mã máy duy nhất định danh (Ví dụ: CNC-M3-01) |
| `name` | VARCHAR(100) | NOT NULL | Tên máy (Ví dụ: Máy tiện CNC 5 Trục Haas) |
| `type` | VARCHAR(50) | | Loại máy: CNC, ROBOT_ARM, CONVEYOR, PUMP, BOILER, etc. |
| `status` | ENUM | DEFAULT 'OFF' | Trạng thái máy: 'ON', 'OFF', 'ERROR', 'MAINTENANCE' |
| `position_x` | DOUBLE | | Tọa độ X của máy trong không gian mô hình 3D phân xưởng |
| `position_y` | DOUBLE | | Tọa độ Y trong mô hình 3D |
| `position_z` | DOUBLE | | Tọa độ Z trong mô hình 3D |
| `install_date` | DATE | | Ngày đưa vào vận hành |
| `last_maintenance`| DATE | | Ngày bảo trì gần nhất |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày tạo |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Ngày cập nhật |

#### Bảng: `sensors` (Quản lý các cảm biến IoT gắn trên máy)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `machine_id` | INT | FOREIGN KEY -> `machines(id)` | Thuộc máy móc nào |
| `code` | VARCHAR(50) | UNIQUE, NOT NULL | Mã sensor (định danh Topic MQTT, ví dụ: sensor/cnc01/temp) |
| `name` | VARCHAR(100) | NOT NULL | Tên cảm biến (Cảm biến nhiệt độ trục chính) |
| `type` | ENUM | NOT NULL | Loại dữ liệu: 'TEMPERATURE', 'VIBRATION', 'SPEED', 'POWER', 'STATUS', 'OUTPUT' |
| `unit` | VARCHAR(20) | | Đơn vị đo: °C, mm/s, RPM, kW, pcs, ON/OFF |
| `min_threshold`| DOUBLE | | Ngưỡng dưới an toàn (Nếu có) |
| `max_threshold`| DOUBLE | | Ngưỡng trên an toàn (Nếu vượt qua sẽ kích hoạt cảnh báo) |
| `status` | ENUM | DEFAULT 'ACTIVE' | Trạng thái cảm biến: 'ACTIVE', 'INACTIVE', 'FAULT' |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày tạo |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Ngày cập nhật |

#### Bảng: `telemetry_logs` (Nhật ký dữ liệu cảm biến IoT - Dữ liệu chuỗi thời gian)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính (Tự tăng cho khối lượng bản ghi cực lớn) |
| `sensor_id` | INT | FOREIGN KEY -> `sensors(id)` | Cảm biến phát sinh dữ liệu |
| `value` | DOUBLE | NOT NULL | Giá trị số đo tại thời điểm gửi dữ liệu |
| `timestamp` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời gian cảm biến gửi dữ liệu về (Được tạo Index) |

> [!TIP]
> **Giải pháp phân kỳ tối ưu hóa lưu trữ trong MariaDB:** 
> Do bảng `telemetry_logs` sẽ tăng trưởng bản ghi rất nhanh (hàng triệu bản ghi mỗi ngày), chúng ta sẽ áp dụng **MariaDB Range Partitioning** theo thời gian (theo tháng hoặc tuần). Đồng thời thiết lập một worker chạy nền để định kỳ lưu trữ các phân vùng cũ (ví dụ dữ liệu > 3 tháng) ra file nén dạng Cold Storage (ví dụ CSV nén trên S3) và drop phân vùng cũ để duy trì hiệu suất đọc ghi tối ưu cho cơ sở dữ liệu chính.

#### Bảng: `alerts` (Nhật ký cảnh báo sự cố từ cảm biến)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `sensor_id` | INT | FOREIGN KEY -> `sensors(id)` | Cảm biến gây lỗi |
| `machine_id` | INT | FOREIGN KEY -> `machines(id)` | Thiết bị gặp sự cố |
| `type` | VARCHAR(50) | NOT NULL | Loại lỗi: 'OVERHEAT', 'HIGH_VIBRATION', 'UNEXPECTED_STOP', etc. |
| `severity` | ENUM | NOT NULL | Mức độ nghiêm trọng: 'WARNING', 'CRITICAL' |
| `message` | TEXT | NOT NULL | Nội dung chi tiết thông điệp cảnh báo |
| `status` | ENUM | DEFAULT 'ACTIVE' | Trạng thái: 'ACTIVE' (Đang lỗi), 'ACKNOWLEDGED' (Đã nhận), 'RESOLVED' (Đã xử lý xong) |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm phát sinh cảnh báo |
| `resolved_at` | TIMESTAMP | NULLABLE | Thời điểm lỗi được khắc phục |

#### Bảng: `maintenance_schedules` (Lịch bảo trì định kỳ thiết bị)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `machine_id` | INT | FOREIGN KEY -> `machines(id)` | Thiết bị cần bảo trì |
| `technician_id`| INT | FOREIGN KEY -> `users(id)` | Kỹ thuật viên được chỉ định phụ trách |
| `title` | VARCHAR(150) | NOT NULL | Tiêu đề công việc (Ví dụ: Tra dầu định kỳ quý 2) |
| `description` | TEXT | | Mô tả các bước thực hiện bảo trì |
| `frequency` | ENUM | NOT NULL | Tần suất: 'DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY' |
| `scheduled_date`| DATE | NOT NULL | Ngày dự kiến thực hiện |
| `status` | ENUM | DEFAULT 'PENDING' | Trạng thái: 'PENDING', 'COMPLETED', 'OVERDUE', 'CANCELLED' |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày lập lịch |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Ngày cập nhật gần nhất |

#### Bảng: `incident_tickets` (Quản lý ticket sự cố và sửa chữa đột xuất)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `machine_id` | INT | FOREIGN KEY -> `machines(id)` | Thiết bị gặp sự cố cần sửa chữa |
| `alert_id` | INT | FOREIGN KEY -> `alerts(id)` | (Tùy chọn) Liên kết với cảnh báo IoT kích hoạt ticket |
| `reported_by` | INT | FOREIGN KEY -> `users(id)` | Người báo cáo lỗi (Operator hoặc Hệ thống tự động) |
| `assigned_to` | INT | FOREIGN KEY -> `users(id)` | Kỹ thuật viên được chỉ định xử lý |
| `title` | VARCHAR(150) | NOT NULL | Tiêu đề lỗi (Ví dụ: Trục máy CNC phát ra tiếng ồn lớn) |
| `description` | TEXT | | Mô tả chi tiết hiện trạng sự cố |
| `priority` | ENUM | DEFAULT 'MEDIUM' | Mức ưu tiên: 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL' |
| `status` | ENUM | DEFAULT 'OPEN' | Trạng thái xử lý: 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED' |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm mở ticket |
| `resolved_at` | TIMESTAMP | NULLABLE | Thời điểm khắc phục xong sự cố |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | Thời gian cập nhật gần nhất |

#### Bảng: `machine_logs` (Nhật ký lịch sử vận hành chi tiết của máy)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Khóa chính |
| `machine_id` | INT | FOREIGN KEY -> `machines(id)` | Thiết bị ghi nhận log |
| `event_type` | ENUM | NOT NULL | Loại sự kiện: 'STATUS_CHANGE', 'MAINTENANCE', 'INCIDENT', 'USER_ACTION' |
| `description` | TEXT | NOT NULL | Mô tả hành động/Sự kiện (Ví dụ: Khởi động máy, Thay đổi trạng thái lỗi) |
| `timestamp` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời gian ghi nhận nhật ký |

---

## PHẦN III: THIẾT KẾ TƯƠNG TÁC NGƯỜI DÙNG (USE-CASE & USER-FLOW)

Hệ thống phục vụ 4 đối tượng người dùng (Actors) chính với các quyền hạn và nhiệm vụ chuyên biệt.

### 1. Sơ đồ Use-Case Tổng Thể

```mermaid
graph TD
    subgraph System ["Nền tảng Digital Twin Nhà máy"]
        UC1[Quản lý Phân xưởng & Nhà máy]
        UC2[Upload & Cấu hình Mô hình 3D/360°]
        UC3[Quản lý Cấu hình Máy móc & IoT Sensors]
        UC4[Điều hướng tương tác 3D/360°]
        UC5[Giám sát Dữ liệu IoT Real-time]
        UC6[Nhận Cảnh báo Sự cố Tức thời]
        UC7[Quản lý Lịch Bảo trì Định kỳ]
        UC8[Quản lý & Xử lý Ticket Sự cố]
        UC9[Xem Lịch sử Hoạt động Thiết bị]
        UC10[Xem Báo cáo Phân tích Hiệu suất & Năng lượng]
    end

    Admin((Admin / Ban quản lý))
    Technician((Kỹ thuật viên bảo trì))
    Operator((Công nhân vận hành))
    Viewer((Khách tham quan / Đối tác))

    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10

    Technician --> UC4
    Technician --> UC5
    Technician --> UC6
    Technician --> UC8
    Technician --> UC9

    Operator --> UC4
    Operator --> UC5
    Operator --> UC6
    Operator --> UC8
    Operator --> UC9

    Viewer --> UC4
    Viewer --> UC5
    Viewer --> UC10
```

### 2. Mô Tả Chi Tiết Nhiệm Vụ Của Các Actor
*   **Admin / Ban quản lý nhà máy:** Quyền cao nhất. Thực hiện thiết lập cấu hình nhà máy, phân xưởng, tải lên mô hình 3D, thiết lập vị trí tương quan của máy móc trong không gian 3D, định nghĩa ngưỡng cảnh báo cho cảm biến, quản lý nhân sự, xem toàn bộ báo cáo phân tích hiệu suất tổng quan của nhà máy.
*   **Kỹ thuật viên bảo trì:** Tập trung vào kỹ thuật và duy trì trạng thái hoạt động an toàn của máy. Họ sử dụng hệ thống để xem lịch bảo trì định kỳ, nhận thông báo đẩy tức thời khi có sự cố, cập nhật trạng thái sửa chữa trên ticket, xem lịch sử sửa chữa của máy trước đó để hỗ trợ chuẩn đoán lỗi.
*   **Operator (Công nhân vận hành):** Người trực tiếp làm việc cạnh máy. Giám sát trực quan dữ liệu cảm biến thực tế của máy mình đang phụ trách thông qua giao diện máy tính bảng/mobile. Khi phát hiện hiện tượng bất thường (kể cả cảm biến chưa báo động), họ có thể chủ động chụp ảnh và tạo ticket báo cáo sự cố ngay tại hiện trường.
*   **Viewer (Khách tham quan / Đối tác):** Chỉ có quyền đọc (Read-only). Trải nghiệm tham quan nhà máy ảo qua ảnh panorama 360° liên kết và mô hình 3D tương tác. Xem dữ liệu sản xuất công khai để đánh giá năng lực công nghệ của nhà máy (thường dùng trong mục đích marketing, trình bày đối tác).

---

### 3. Sơ đồ User-Flow Chi Tiết

#### Luồng 1: Điều hướng tương tác & Giám sát dữ liệu IoT Real-time trên giao diện 3D/360°

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng (Manager/Operator)
    participant FE as Frontend (Next.js/React Three Fiber)
    participant BE as Backend (Node.js API)
    participant WS as WebSocket Server
    participant Cache as Redis (Latest State Cache)

    User->>FE: Truy cập Dashboard & Chọn Nhà máy/Phân xưởng
    FE->>BE: GET /api/v1/workshops/{id} (Lấy thông tin và đường dẫn 3D/360°)
    BE-->>FE: Trả về Metadata & Asset Paths (GLTF/OBJ, JPG 360)
    FE->>FE: Khởi tạo renderer Three.js & Tải mô hình 3D của phân xưởng
    FE->>WS: Đăng ký kết nối WebSocket room `workshop_{id}`
    WS-->>FE: Xác nhận kết nối thành công vào phòng giám sát phân xưởng
    FE->>BE: GET /api/v1/workshops/{id}/sensors/latest (Lấy trạng thái IoT hiện tại)
    BE->>Cache: HGETALL sensor:latest:{workshop_id}
    Cache-->>BE: Trả về dữ liệu IoT mới nhất của tất cả cảm biến
    BE-->>FE: Trả về danh sách cảm biến và giá trị gần nhất
    FE->>FE: Vẽ các điểm nóng (Hot-spots/Billboards) chứa thông số cạnh các máy trong mô hình 3D
    FE->>FE: Tô màu máy dựa trên trạng thái hoạt động hiện tại (Green: Chạy, Red: Lỗi, Grey: Tắt)
    
    loop Cập nhật dữ liệu thời gian thực không tải lại trang
        WS->>FE: Sự kiện WebSocket `telemetry_update` (Sensor ID, Value, Status)
        FE->>FE: Cập nhật giá trị hiển thị trên UI & đổi màu hiệu ứng mô hình 3D (Nếu trạng thái thay đổi)
    end
```

#### Luồng 2: Cảnh báo sự cố vượt ngưỡng IoT & Quy trình tự động xử lý Ticket Bảo Trì

```mermaid
sequenceDiagram
    autonumber
    participant Gateway as Thiết bị IoT Gateway tại Nhà máy
    participant Broker as MQTT Broker (EMQX)
    participant BE as Backend Node.js (Worker Ingestion)
    participant DB as MariaDB (Lưu trữ quan hệ)
    participant Cache as Redis Cache
    participant WS as WebSocket Server
    participant FE as App Di Động Kỹ Thuật Viên / Dashboard Ban quản lý

    Gateway->>Broker: Publish JSON dữ liệu đo đạc (Cảm biến nhiệt độ máy CNC-01 đạt 95.5°C)
    Broker->>BE: Forward dữ liệu cảm biến (Sensor: temp, Value: 95.5)
    BE->>BE: Đối chiếu với ngưỡng cấu hình trong Memory (Max Temp: 90°C) -> Phát hiện VƯỢT NGƯỠNG!
    
    par Xử lý dữ liệu song song (Async)
        BE->>DB: INSERT INTO telemetry_logs (sensor_id, value, timestamp)
        BE->>Cache: HMSET sensor:latest:temp (value=95.5, status=ALARM)
    end

    BE->>DB: Ghi nhận cảnh báo mới (INSERT INTO alerts)
    DB-->>BE: Trả về alert_id
    BE->>DB: Tự động khởi tạo ticket sự cố (INSERT INTO incident_tickets, Priority: CRITICAL, Status: OPEN)
    DB-->>BE: Trả về ticket_id

    par Gửi thông báo tức thời
        BE->>WS: Phát sự kiện thông báo `new_alert` & `new_ticket`
        WS->>FE: Đẩy tín hiệu cảnh báo khẩn cấp qua WebSocket
    end
    
    FE->>FE: Màn hình giám sát 3D nhấp nháy Đỏ tại vị trí máy CNC-01 & Kêu còi báo động trên UI
    actor Tech as Kỹ thuật viên bảo trì
    FE->>Tech: Gửi Push Notification thông báo sự cố trên điện thoại của kỹ sư
    Tech->>FE: Mở app, xem thông số lỗi, ấn nút "Xác Nhận Xử Lý" (Acknowledge)
    FE->>BE: PATCH /api/v1/tickets/{ticket_id} (Trạng thái: IN_PROGRESS)
    BE->>DB: Cập nhật trạng thái ticket sang IN_PROGRESS và phân công cụ thể kỹ sư xử lý
    BE->>WS: Phát cập nhật trạng thái ticket
    FE->>FE: Chuyển màu mô hình máy CNC-01 từ ĐỎ (Lỗi) sang VÀNG (Đang khắc phục)
    
    Note over Tech, FE: Kỹ thuật viên hoàn thành sửa chữa máy vật lý tại phân xưởng
    
    Tech->>FE: Cập nhật mô tả xử lý sự cố & Đóng ticket (RESOLVED)
    FE->>BE: PATCH /api/v1/tickets/{ticket_id} (Trạng thái: RESOLVED)
    BE->>DB: Cập nhật trạng thái ticket & Cập nhật trạng thái máy CNC-01 sang 'ON' (Bình thường)
    BE->>WS: Phát cập nhật trạng thái hoạt động bình thường
    FE->>FE: Đổi màu mô hình máy CNC-01 về XANH LÁ (Bình thường), tắt còi báo động
```

---

## PHẦN IV: KIẾN TRÚC XỬ LÝ DỮ LIỆU REAL-TIME & ĐỒNG BỘ 3D

Để đáp ứng khối lượng dữ liệu IoT lớn với độ trễ thấp mà không gây quá tải cho hệ thống, kiến trúc cần tách biệt rõ ràng giữa luồng xử lý thời gian thực (Hot Path) và luồng lưu trữ lâu dài (Cold Path).

### 1. Sơ đồ Kiến trúc Hệ thống (System Architecture)

```mermaid
flowchart TD
    subgraph IoT_Layers ["Tầng Cảm Biến Vật Lý & Kết Nối"]
        Sensors["Cảm Biến IoT (Nhiệt độ, Rung, Vòng quay...)"]
        PLC["Bộ điều khiển PLC (Modbus, OPC-UA)"]
        Gateway["Edge Gateway (Chạy Node-RED / Custom Agent)"]
        Sensors --> PLC
        PLC --> Gateway
    end

    subgraph Ingestion_Layer ["Tầng Tiếp Nhận & Hàng Đợi (Ingestion)"]
        Broker["MQTT Broker Cluster (EMQX)"]
        Kafka["Apache Kafka (Đệm thông điệp & Phân phối)"]
        Gateway -- "MQTT qua TLS (MQTTS)" --> Broker
        Broker --> Kafka
    end

    subgraph Storage_Layer ["Tầng Lưu Trữ & Xử Lý (Storage & Processing)"]
        NodeWorker["Node.js IoT Worker (Đọc Kafka, check ngưỡng)"]
        Redis["Redis Cache (Lưu Latest State & Pub/Sub)"]
        MariaDB[("MariaDB Cluster (Lưu config, tickets, metadata)")]
        Timescale[("TimescaleDB / MariaDB Partitioned Table (Lưu Telemetry Logs)")]
        
        Kafka --> NodeWorker
        NodeWorker -- "Ghi nhanh trạng thái mới nhất" --> Redis
        NodeWorker -- "Ghi logs theo lô (Batch Insert)" --> Timescale
        NodeWorker -- "Tạo ticket cảnh báo" --> MariaDB
    end

    subgraph Delivery_Layer ["Tầng Truyền Tải & Giao Tiếp"]
        ExpressAPI["Node.js / Express API (REST)"]
        SocketServer["Node.js WebSockets (Socket.io Cluster)"]
        
        ExpressAPI --> Redis
        ExpressAPI --> MariaDB
        SocketServer --> Redis
    end

    subgraph Client_Layer ["Tầng Ứng Dụng Khách (Frontend)"]
        NextJS["Next.js Web Application"]
        ThreeJS["WebGL Renderer (React Three Fiber + Panolens.js)"]
        
        NextJS <--> ThreeJS
        NextJS -- "Yêu cầu API REST (HTTPS)" --> ExpressAPI
        NextJS -- "Đăng ký lắng nghe (WebSockets)" --> SocketServer
    end
```

### 2. Giải pháp Kỹ thuật Chi tiết cho Dữ liệu Real-time (Scale & Storage)

*   **Ingestion Pipeline (EMQX + Redis Cache):**
    *   **EMQX Broker:** Sử dụng làm MQTT Broker trung tâm nhờ hiệu năng chịu tải cao (hàng triệu kết nối đồng thời từ thiết bị IoT) và hỗ trợ clustering. Các Edge Gateway tại nhà máy sẽ thu thập dữ liệu từ các máy qua giao thức Modbus/OPC-UA rồi chuyển đổi sang định dạng JSON gửi lên EMQX qua giao thức MQTT bảo mật (MQTTS).
    *   **Node.js IoT Worker:** Là một dịch vụ chạy nền (Background Worker) đăng ký (Subscribe) các topic từ EMQX. Dịch vụ này không xử lý trực tiếp các truy vấn của người dùng để tránh nghẽn. Khi nhận dữ liệu, Worker sẽ:
        1. So sánh giá trị với ngưỡng an toàn lưu sẵn trong bộ nhớ đệm (Redis) để phát hiện sự cố nhanh chóng.
        2. Ghi đè trạng thái mới nhất của sensor vào **Redis Hash** (Ví dụ: Key `sensor:latest:{sensor_id}`) dưới dạng bộ nhớ cache RAM. Do Redis hỗ trợ đọc/ghi hàng trăm nghìn dòng/giây, việc này đảm bảo hệ thống có thể truy vấn trạng thái tức thời của nhà máy với độ trễ gần như bằng 0.
*   **Chiến lược tối ưu hóa ghi MariaDB (Batch Writing & Partitioning):**
    *   **Batch Writing (Ghi theo lô):** Việc thực hiện một lệnh `INSERT` riêng lẻ cho từng dòng dữ liệu từ hàng trăm cảm biến gửi lên liên tục sẽ làm nghẽn ổ đĩa vật lý của hệ thống cơ sở dữ liệu MariaDB. Thay vào đó, Node.js Worker sẽ dồn dữ liệu vào một mảng hàng đợi trong bộ nhớ đệm (Buffer queue) và thực hiện lệnh Bulk Insert (ví dụ 500 dòng một lần hoặc định kỳ mỗi 5 giây) giúp giảm số lượng giao dịch ghi vào ổ đĩa xuống hơn 90%.
    *   **Bảng Phân vùng (Partitioned Table):** Bảng `telemetry_logs` được tạo phân vùng tự động (Partition by Range) theo cột `timestamp` hàng tháng. Điều này mang lại 2 lợi ích cốt lõi:
        1. Tăng tốc độ truy vấn lịch sử dữ liệu cảm biến vì trình tối ưu hóa truy vấn của MariaDB chỉ quét phân vùng của tháng mong muốn (Partition Pruning), bỏ qua hàng trăm triệu dòng ở các tháng khác.
        2. Khi cần xóa dữ liệu cũ (ví dụ dữ liệu đã quá 6 tháng để giải phóng ổ cứng), hệ thống chỉ cần chạy lệnh xóa phân vùng (`DROP PARTITION`) diễn ra ngay lập tức, không gây khóa bảng và không làm tốn tài nguyên hệ thống như lệnh `DELETE FROM ... WHERE timestamp < ...` thông thường.
*   **Truyền dữ liệu đến Frontend (WebSockets Cluster + Redis Pub/Sub):**
    *   Kết nối giữa người dùng Next.js và backend được duy trì thông qua giao thức **WebSockets (sử dụng thư viện Socket.io)**. 
    *   Để mở rộng hệ thống theo chiều ngang (khi lượng người dùng đồng thời tăng lên), chúng ta chạy nhiều phiên bản WebSocket Server phía sau một Load Balancer (Nginx/HAProxy) hỗ trợ sticky sessions. Các WebSocket Server này kết nối với nhau thông qua **Redis Pub/Sub** đóng vai trò làm trục liên lạc trung tâm (Redis Adapter). Khi một worker phát hiện sự cố và gửi thông báo lỗi vào Redis Pub/Sub, toàn bộ các WebSocket node sẽ nhận được và phát đi đến đúng trình duyệt của người dùng bất kể họ đang kết nối tới máy chủ nào.
    *   Người dùng chỉ đăng ký nhận dữ liệu theo phòng (Room) tương ứng với Phân xưởng họ đang xem (ví dụ: `socket.join("workshop_2")`). Điều này giúp tránh lãng phí băng thông mạng khi người dùng không phải nhận luồng dữ liệu từ các phân xưởng khác mà họ không mở trên màn hình.

### 3. Giải pháp Tương tác và Đồng bộ Mô hình 3D / Ảnh 360°

*   **Tích hợp Mô hình 3D trong Next.js:**
    *   Sử dụng **React Three Fiber (R3F)** và **@react-three/drei** (bản wrapper của **Three.js** cho React) để render mô hình 3D phân xưởng (`.gltf`/`.glb`) trực tiếp trên môi hình component của Next.js. R3F giúp dễ dàng quản lý vòng đời render của WebGL và quản lý sự kiện click/hover trên các node mô hình 3D.
    *   Mô hình 3D của nhà máy được tối ưu hóa dung lượng (Mesh simplification, Texture compression dưới dạng KTX2) để đảm bảo thời gian tải trang ban đầu ngắn nhất (< 5MB cho toàn bộ phân xưởng).
*   **Ánh xạ Cảm biến lên Không gian 3D (Billboard/Hot-spots):**
    *   Trong cơ sở dữ liệu, mỗi máy móc có tọa độ tương đối $(X, Y, Z)$ tương ứng với không gian mô hình 3D của phân xưởng.
    *   R3F sẽ lấy danh sách máy từ API và vẽ một component `<Html>` (tính năng của `@react-three/drei` sử dụng kỹ thuật CSS2DRenderer) đè lên mô hình 3D tại đúng tọa độ đó. Component Html này hiển thị một thẻ div tùy chỉnh chứa thông tin thời gian thực của máy (Tên máy, Trạng thái, Chỉ số nhiệt độ/độ rung hiện tại).
    *   Khi dữ liệu cảm biến thay đổi qua kênh WebSocket, React State sẽ cập nhật và component Html này lập tức hiển thị giá trị mới mà không cần render lại toàn bộ khung cảnh 3D.
*   **Tích hợp Không gian Ảnh 360° tương tác:**
    *   Sử dụng thư viện **Panolens.js** hoặc custom Three.js Sphere Geometry để tạo môi trường tham quan ảnh 360°.
    *   Trên ảnh 360°, chúng ta tạo các điểm nóng tương tác (Infospot). Vị trí của các Infospot này được chuyển đổi từ hệ tọa độ cầu sang tọa độ 3D của camera. Khi người dùng click vào Infospot đại diện cho một máy móc, hệ thống sẽ mở ra một cửa sổ popup (modal) hiển thị đồ thị IoT thời gian thực của máy đó.
    *   Thiết lập cơ chế chuyển cảnh mượt mà: Người dùng đang xem mô hình 3D tổng quan có thể click "Bước vào" một vị trí cụ thể trên sàn phân xưởng -> Hệ thống mờ dần (Fade out) mô hình 3D và hiện dần (Fade in) ảnh 360° của vị trí đó, tạo cảm giác di chuyển thực tế.

---

## PHẦN V: KẾ HOẠCH TRIỂN KHAI & PHÂN KỲ DỰ ÁN

Để giảm thiểu rủi ro, dự án được chia thành 4 giai đoạn chính theo thứ tự ưu tiên từ cốt lõi đến nâng cao.

```markdown
- [Phase 1: Số hóa Không gian & Digital Twin Nền tảng (Tháng 1-2)]
  - Xây dựng database cốt lõi trên MariaDB.
  - Xây dựng Next.js frontend tích hợp React Three Fiber để render mô hình 3D và Panolens.js để render ảnh 360°.
  - Phát triển tính năng quản lý danh mục Nhà máy, Phân xưởng, Máy móc và cấu hình vị trí 3D thủ công trên UI.
  - Phân quyền người dùng cơ bản (Admin, Manager, Viewer).

- [Phase 2: Thu thập Dữ liệu IoT & Cảnh báo Tức thời (Tháng 3-4)]
  - Thiết lập MQTT Broker (EMQX) bảo mật và đăng ký cấu hình sensor trong DB.
  - Phát triển dịch vụ Node.js Background Worker để phân tích luồng dữ liệu IoT và kiểm tra ngưỡng báo động.
  - Triển khai Redis làm Latest State Cache và hỗ trợ WebSockets (Socket.io) để truyền tải thông số tức thời lên mô hình 3D.
  - Phát triển giao diện hiển thị dữ liệu trực tiếp trên 3D (Hot-spots) và hệ thống chuông/đèn cảnh báo lỗi trực quan trên UI.

- [Phase 3: Quy trình Bảo trì, Xử lý Sự cố & Báo cáo Analytics (Tháng 5)]
  - Phát triển module quản lý lịch bảo trì định kỳ (Preventive Maintenance).
  - Hoàn thiện quy trình xử lý ticket sự cố (Incident Management) từ tự động tạo ticket khi có alert IoT đến phân công công việc, cập nhật tiến độ xử lý của kỹ sư.
  - Xây dựng trang báo cáo hiệu suất, biểu đồ xu hướng lịch sử cảm biến và thống kê tiêu thụ năng lượng sử dụng thư viện Recharts/Chart.js trên Next.js.
  - Tích hợp gửi cảnh báo qua các kênh bên ngoài (Email, Telegram Bot, Push Notification trên điện thoại).

- [Phase 4: Tích hợp Tính năng Nâng cao (Tháng 6)]
  - Triển khai thuật toán AI phát hiện bất thường và dự đoán thời gian bảo trì (Predictive Maintenance).
  - Phát triển tính năng AR hỗ trợ kỹ thuật viên quét mã QR trên máy để overlay thông số trực tiếp lên camera điện thoại.
  - Tối ưu hóa hiệu suất cơ sở dữ liệu: Thiết lập phân vùng bảng MariaDB, cơ chế nén tự động lưu trữ dữ liệu lịch sử lâu năm ra ngoài Cold Storage.
```

---

## PHẦN VI: ĐỀ XUẤT BỔ SUNG & GIẢI PHÁP SÁNG TẠO NÂNG CAO GIÁ TRỊ

Để Nền tảng Digital Twin Nhà máy của StarGlobal 3D vượt trội hơn so với các đối thủ trên thị trường và mang lại giá trị thực tế cao nhất cho khách hàng, tôi đề xuất tích hợp thêm các giải pháp công nghệ sau:

### 1. Bảo trì dự đoán bằng trí tuệ nhân tạo (AI Predictive Maintenance)
*   **Vấn đề:** Hệ thống cảnh báo thông thường chỉ phát hiện lỗi khi thông số *đã vượt ngưỡng* (ví dụ nhiệt độ máy đã quá 90°C), lúc này sự cố đã xảy ra và dây chuyền có thể đã phải dừng hoạt động (Downtime lớn).
*   **Giải pháp bổ sung:** Xây dựng mô hình Machine Learning chạy nền (sử dụng Python với thư viện TensorFlow hoặc Scikit-Learn để huấn luyện và triển khai API dự báo qua FastAPI) tích hợp vào luồng dữ liệu của Node.js:
    *   **Phát hiện bất thường sớm (Anomaly Detection):** Sử dụng thuật toán Unsupervised Learning như *Isolation Forest* hoặc mạng Nơ-ron *Autoencoder* để phân tích dữ liệu đa chiều (kết hợp cả Nhiệt độ + Độ rung + Dòng điện tiêu thụ). Hệ thống có thể phát hiện ra các hành vi "lạ" của máy mặc dù các chỉ số đơn lẻ chưa hề vượt ngưỡng an toàn.
    *   **Dự đoán tuổi thọ còn lại (RUL - Remaining Useful Life):** Sử dụng mô hình mạng nơ-ron hồi quy LSTM để dự báo chính xác bao nhiêu ngày nữa thì ổ bi hoặc động cơ của máy CNC cần được thay thế dựa trên tốc độ suy hao của thiết bị trong quá khứ, giúp nhà máy lên lịch mua sắm linh kiện thay thế chủ động trước khi máy hỏng hẳn.

### 2. Hỗ trợ Hiện trường bằng Thực tế tăng cường AR (WebXR / QR Code Overlay)
*   **Ý tưởng:** Khi kỹ thuật viên di chuyển trực tiếp dưới nhà máy, việc tra cứu thông tin máy trên máy tính hay tìm kiếm ID thiết bị thủ công trên app rất mất thời gian.
*   **Giải pháp bổ sung:** Tích hợp công nghệ **WebXR** trực tiếp trên ứng dụng Next.js để chạy tính năng AR ngay trên trình duyệt di động mà không cần cài đặt app từ App Store/Google Play:
    *   Mỗi máy móc vật lý tại nhà máy sẽ được dán một nhãn mã **QR Code duy nhất**.
    *   Kỹ thuật viên tại hiện trường dùng camera điện thoại quét mã QR thông qua giao diện Web của nền tảng Digital Twin.
    *   Trình duyệt sẽ tự động nhận diện thiết bị, mở camera AR và vẽ đè (Overlay) bảng thông số kỹ thuật, giá trị nhiệt độ/áp suất thời gian thực và danh sách các bước hướng dẫn sửa chữa (checklist) trực tiếp lên màn hình camera thực tế khớp với góc nhìn của kỹ sư. Điều này giúp nâng cao độ an toàn và tốc độ sửa chữa của kỹ thuật viên lên gấp nhiều lần.

### 3. Tính toán tự động chỉ số hiệu suất tổng thể thiết bị (OEE - Overall Equipment Effectiveness)
*   **Ý tưởng:** Chuyển đổi dữ liệu IoT thô thành chỉ số tài chính kinh doanh có giá trị trực tiếp cho Ban giám đốc.
*   **Giải pháp bổ sung:** Thiết lập công thức tự động tính toán OEE thời gian thực cho từng máy và toàn nhà máy:
    $$\text{OEE} = \text{Mức độ sẵn sàng (Availability)} \times \text{Hiệu suất vận hành (Performance)} \times \text{Mức độ chất lượng (Quality)}$$
    *   *Availability:* Tính toán tự động từ trạng thái ON/OFF/ERROR ghi nhận qua cảm biến trạng thái của máy.
    *   *Performance:* So sánh sản lượng sản xuất thực tế thu thập từ cảm biến bộ đếm sản phẩm (Counter) với công suất thiết kế định mức của máy.
    *   *Quality:* Tích hợp dữ liệu từ hệ thống quản lý chất lượng (QMS) hoặc cảm biến camera AI phát hiện sản phẩm lỗi để tính tỷ lệ sản phẩm đạt chất lượng đầu ra.
    *   Chỉ số này sẽ được hiển thị dạng biểu đồ Heatmap trên Dashboard chính dành cho Ban giám đốc để nhanh chóng phát hiện ra nút thắt cổ chai (Bottleneck) trong toàn bộ quy trình sản xuất.

### 4. Triển khai Edge Computing Gateway để bảo vệ băng thông và hoạt động ngoại tuyến (Offline-First)
*   **Vấn đề:** Nếu truyền trực tiếp mọi luồng dữ liệu cảm biến tần suất cao (ví dụ cảm biến độ rung gửi dữ liệu 100Hz - 100 gói tin mỗi giây) lên đám mây (Cloud) sẽ làm nghẽn đường truyền internet của nhà máy và tốn chi phí băng thông, lưu trữ cực kỳ lớn. Ngoài ra, nếu mất kết nối internet, nhà máy sẽ mất hoàn toàn khả năng cảnh báo sự cố.
*   **Giải pháp bổ sung:** Khuyên dùng giải pháp **Edge Computing (Tính toán tại biên)** bằng việc lắp đặt các bộ Gateway công nghiệp (nhỏ gọn như Raspberry Pi công nghiệp hoặc IPC) chạy phần mềm xử lý dữ liệu cục bộ trước khi gửi lên đám mây:
    *   *Lọc dữ liệu tại biên:* Cảm biến độ rung liên tục gửi dữ liệu 100Hz về Gateway biên. Gateway biên sẽ tính toán giá trị RMS (trung bình bình phương) cục bộ và chỉ gửi kết quả tổng hợp lên Cloud mỗi 10 giây/lần. Nó chỉ gửi dữ liệu thô chi tiết lên khi phát hiện có sự dao động bất thường vượt ngưỡng.
    *   *Cảnh báo cục bộ (Offline Alarm):* Trường hợp mất kết nối internet từ nhà máy lên Server trung tâm, Edge Gateway vẫn lưu trữ tạm thời dữ liệu cảm biến vào bộ nhớ trong và tự động điều khiển còi/đèn báo động vật lý kết nối trực tiếp trong phân xưởng để bảo vệ an toàn cho công nhân mà không phụ thuộc vào mạng đám mây. Khi có mạng trở lại, Gateway sẽ tự động đồng bộ bù dữ liệu (Backfill) lên server trung tâm.

---
## KẾT LUẬN

Proposal này được thiết kế để giải quyết toàn diện bài test năng lực đầu vào của **StarGlobal 3D**. Giải pháp không chỉ đáp ứng đầy đủ các yêu cầu kỹ thuật cơ bản đặt ra (MariaDB, Node.js, Next.js) mà còn đưa ra các kiến trúc hệ thống thực tế có khả năng mở rộng tốt, chiến lược tối ưu hóa xử lý real-time chi tiết cùng những đề xuất công nghệ đột phá (AI, AR, Edge Computing) phù hợp với định hướng phát triển Smart Factory hiện nay. 

Rất mong nhận được phản hồi và có cơ hội trao đổi chi tiết hơn cùng Ban giám đốc và các chuyên gia công nghệ tại StarGlobal 3D trong buổi phỏng vấn sắp tới.

*Trân trọng cảm ơn!*
