'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. factories
    await queryInterface.createTable('factories', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      location: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      model_3d_url: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      thumbnail_url: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 2. workshops
    await queryInterface.createTable('workshops', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      factory_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'factories',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      layout_config: {
        type: Sequelize.JSON,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 3. users
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      workshop_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'workshops',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      username: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      role: {
        type: Sequelize.ENUM('ADMIN', 'MANAGER', 'TECHNICIAN', 'OPERATOR', 'VIEWER'),
        allowNull: false
      },
      is_active: {
        type: Sequelize.TINYINT,
        defaultValue: 1
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 4. assets
    await queryInterface.createTable('assets', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      workshop_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'workshops',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      type: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      specs: {
        type: Sequelize.JSON,
        allowNull: true
      },
      installation_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('RUNNING', 'STOPPED', 'MAINTENANCE', 'ERROR'),
        defaultValue: 'STOPPED'
      },
      position_3d: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 5. iot_devices
    await queryInterface.createTable('iot_devices', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      asset_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'assets',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      device_token: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      protocol: {
        type: Sequelize.ENUM('MQTT', 'HTTP', 'COAP', 'OPCUA'),
        defaultValue: 'MQTT'
      },
      status: {
        type: Sequelize.ENUM('ONLINE', 'OFFLINE', 'FAULT'),
        defaultValue: 'OFFLINE'
      },
      last_seen: {
        type: Sequelize.DATE,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 6. telemetry_data (partitioned)
    // Note: Due to range partition on DATETIME timestamp, we'll create the telemetry_data table with raw SQL query to support partition.
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS telemetry_data (
        id BIGINT NOT NULL,
        device_id INT NOT NULL,
        attribute VARCHAR(100) NOT NULL,
        value FLOAT NOT NULL,
        unit VARCHAR(50) NOT NULL,
        timestamp DATETIME NOT NULL,
        PRIMARY KEY (id, timestamp)
      ) ENGINE=InnoDB
      PARTITION BY RANGE (TO_DAYS(timestamp)) (
        PARTITION p2026_06 VALUES LESS THAN (TO_DAYS('2026-07-01')),
        PARTITION p2026_07 VALUES LESS THAN (TO_DAYS('2026-08-01')),
        PARTITION p2026_08 VALUES LESS THAN (TO_DAYS('2026-09-01')),
        PARTITION p_future VALUES LESS THAN MAXVALUE
      );
    `);

    // Create index on telemetry_data
    await queryInterface.addIndex('telemetry_data', ['device_id', 'timestamp'], {
      name: 'idx_telemetry_device_time'
    });

    // 7. alerts
    await queryInterface.createTable('alerts', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      asset_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'assets',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      device_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'iot_devices',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      attribute: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      threshold_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      actual_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      severity: {
        type: Sequelize.ENUM('WARNING', 'CRITICAL'),
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'),
        defaultValue: 'ACTIVE'
      },
      triggered_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      resolved_at: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // 8. maintenance_tickets
    await queryInterface.createTable('maintenance_tickets', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      asset_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'assets',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      assigned_to: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      ticket_type: {
        type: Sequelize.ENUM('PREVENTIVE', 'BREAKDOWN'),
        defaultValue: 'BREAKDOWN'
      },
      priority: {
        type: Sequelize.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
        defaultValue: 'MEDIUM'
      },
      status: {
        type: Sequelize.ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'),
        defaultValue: 'OPEN'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      resolution_note: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      image_url: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      resolved_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 9. maintenance_schedules
    await queryInterface.createTable('maintenance_schedules', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      asset_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'assets',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      interval_days: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      next_due_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      last_done_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('ACTIVE', 'PAUSED', 'OVERDUE'),
        defaultValue: 'ACTIVE'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for tables
    await queryInterface.addIndex('factories', ['name'], { name: 'idx_factory_name' });
    await queryInterface.addIndex('users', ['role'], { name: 'idx_users_role' });
    await queryInterface.addIndex('assets', ['type'], { name: 'idx_assets_type' });
    await queryInterface.addIndex('assets', ['status'], { name: 'idx_assets_status' });
    await queryInterface.addIndex('iot_devices', ['status'], { name: 'idx_iot_device_status' });
    await queryInterface.addIndex('alerts', ['status'], { name: 'idx_alerts_status' });
    await queryInterface.addIndex('alerts', ['severity'], { name: 'idx_alerts_severity' });
    await queryInterface.addIndex('maintenance_tickets', ['status'], { name: 'idx_tickets_status' });
    await queryInterface.addIndex('maintenance_tickets', ['priority'], { name: 'idx_tickets_priority' });
    await queryInterface.addIndex('maintenance_schedules', ['next_due_date'], { name: 'idx_schedules_due_date' });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('maintenance_schedules');
    await queryInterface.dropTable('maintenance_tickets');
    await queryInterface.dropTable('alerts');
    await queryInterface.dropTable('telemetry_data');
    await queryInterface.dropTable('iot_devices');
    await queryInterface.dropTable('assets');
    await queryInterface.dropTable('users');
    await queryInterface.dropTable('workshops');
    await queryInterface.dropTable('factories');
  }
};
