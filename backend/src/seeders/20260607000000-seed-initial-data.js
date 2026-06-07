'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. factories
    await queryInterface.bulkInsert('factories', [{
      id: 1,
      name: 'Nhà máy Thông minh StarGlobal 3D',
      location: 'Lô E2a-II, Khu Công nghệ cao, TP. Thủ Đức, TP. Hồ Chí Minh',
      description: 'Nhà máy tiên phong số hóa Digital Twin 3D/360° tích hợp IoT thời gian thực.',
      model_3d_url: '/assets/models/factory_layout.glb',
      thumbnail_url: '/assets/images/factory_thumbnail.jpg',
      created_at: new Date(),
      updated_at: new Date()
    }], {});

    // 2. workshops
    await queryInterface.bulkInsert('workshops', [{
      id: 1,
      factory_id: 1,
      name: 'Phân xưởng Gia công CNC & Robot',
      layout_config: JSON.stringify({
        camera: { position: [0, 15, 20], target: [0, 0, 0] },
        panoramas: [
          { id: "pano_01", name: "Khu máy CNC", path: "/assets/panoramas/pano_cnc.jpg", position: [-3, 1, -2] },
          { id: "pano_02", name: "Khu ráp Robot", path: "/assets/panoramas/pano_robot.jpg", position: [0, 1, -1] }
        ]
      }),
      created_at: new Date(),
      updated_at: new Date()
    }], {});

    // 3. users
    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        workshop_id: 1,
        username: 'admin',
        email: 'admin@starglobal3d.com',
        password_hash: '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG', // admin123
        role: 'ADMIN',
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        workshop_id: 1,
        username: 'tech_nam',
        email: 'nam.nguyen@starglobal3d.com',
        password_hash: '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG',
        role: 'TECHNICIAN',
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        workshop_id: 1,
        username: 'operator_vy',
        email: 'vy.tran@starglobal3d.com',
        password_hash: '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG',
        role: 'OPERATOR',
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 4,
        workshop_id: 1,
        username: 'viewer_guest',
        email: 'guest@starglobal3d.com',
        password_hash: '$2b$10$x2gdRNzTX8IILLjl2r6Ccu1pvxfQvM2tgMqXBx2to2odCNtDe8nmG',
        role: 'VIEWER',
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});

    // 4. assets
    await queryInterface.bulkInsert('assets', [
      {
        id: 1,
        workshop_id: 1,
        name: 'Máy Phay CNC Haas VF-2',
        type: 'CNC',
        specs: JSON.stringify({ max_speed: 10000, axes: 3, power_kw: 22.4 }),
        installation_date: '2024-01-15',
        status: 'RUNNING',
        position_3d: '-4, 0.5, -2',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        workshop_id: 1,
        name: 'Cánh tay Robot Fanuc M-20iB',
        type: 'ROBOT_ARM',
        specs: JSON.stringify({ payload_kg: 20, reach_mm: 1811, axes: 6 }),
        installation_date: '2024-05-10',
        status: 'RUNNING',
        position_3d: '0, 0.8, -1',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        workshop_id: 1,
        name: 'Băng chuyền Đóng gói Conveyor X1',
        type: 'CONVEYOR',
        specs: JSON.stringify({ max_load_kg: 500, speed_ms: 1.5, length_m: 12 }),
        installation_date: '2024-03-20',
        status: 'RUNNING',
        position_3d: '4, 0.2, 2',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});

    // 5. iot_devices
    await queryInterface.bulkInsert('iot_devices', [
      {
        id: 1,
        asset_id: 1,
        device_token: 'token_cnc_haas',
        protocol: 'MQTT',
        status: 'ONLINE',
        last_seen: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        asset_id: 2,
        device_token: 'token_robot_fanuc',
        protocol: 'MQTT',
        status: 'ONLINE',
        last_seen: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        asset_id: 3,
        device_token: 'token_conveyor_x1',
        protocol: 'MQTT',
        status: 'ONLINE',
        last_seen: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});

    // 6. maintenance_schedules
    await queryInterface.bulkInsert('maintenance_schedules', [
      {
        id: 1,
        asset_id: 1,
        title: 'Thay dầu trục chính máy Haas VF-2',
        description: 'Thực hiện thay dầu thủy lực và bôi trơn trục gia công chính.',
        interval_days: 90,
        next_due_date: '2026-07-15',
        last_done_date: '2026-04-16',
        status: 'ACTIVE',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        asset_id: 2,
        title: 'Kiểm tra độ rơ khớp nối robot Fanuc',
        description: 'Kiểm tra độ rơ cơ học của 6 khớp nối chính, bơm mỡ bò chuyên dụng.',
        interval_days: 30,
        next_due_date: '2026-06-25',
        last_done_date: '2026-05-26',
        status: 'ACTIVE',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('maintenance_schedules', null, {});
    await queryInterface.bulkDelete('iot_devices', null, {});
    await queryInterface.bulkDelete('assets', null, {});
    await queryInterface.bulkDelete('users', null, {});
    await queryInterface.bulkDelete('workshops', null, {});
    await queryInterface.bulkDelete('factories', null, {});
  }
};
