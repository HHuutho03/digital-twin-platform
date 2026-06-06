const mqtt = require('mqtt');
require('dotenv').config();

const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://127.0.0.1:1883';

function startSimulator() {
  console.log('📡 Starting IoT Device Simulator...');
  
  const client = mqtt.connect(brokerUrl);

  client.on('connect', () => {
    console.log('✅ IoT Simulator connected to MQTT Broker.');
    
    // Periodically publish mock data every 2 seconds
    setInterval(() => {
      // 1. CNC Haas VF-2 simulator
      const cncData = {
        device_token: 'token_cnc_haas',
        timestamp: new Date().toISOString(),
        data: {
          temperature: parseFloat((65 + Math.random() * 28).toFixed(1)), // 65 - 93 °C
          vibration: parseFloat((1.2 + Math.random() * 4.5).toFixed(2)),   // 1.2 - 5.7 mm/s
          speed: Math.floor(1800 + Math.random() * 800)                  // 1800 - 2600 RPM
        }
      };
      client.publish('telemetry/token_cnc_haas', JSON.stringify(cncData));

      // 2. Robot Fanuc M-20iB simulator
      const robotData = {
        device_token: 'token_robot_fanuc',
        timestamp: new Date().toISOString(),
        data: {
          temperature: parseFloat((42 + Math.random() * 20).toFixed(1)), // 42 - 62 °C
          vibration: parseFloat((0.8 + Math.random() * 2.2).toFixed(2)),   // 0.8 - 3.0 mm/s
          speed: Math.floor(60 + Math.random() * 35)                      // 60 - 95 %
        }
      };
      client.publish('telemetry/token_robot_fanuc', JSON.stringify(robotData));

      // 3. Conveyor X1 simulator
      const conveyorData = {
        device_token: 'token_conveyor_x1',
        timestamp: new Date().toISOString(),
        data: {
          speed: parseFloat((0.8 + Math.random() * 1.0).toFixed(2)),       // 0.8 - 1.8 m/s
          energy: parseFloat((12 + Math.random() * 8).toFixed(1))          // 12 - 20 kW
        }
      };
      client.publish('telemetry/token_conveyor_x1', JSON.stringify(conveyorData));

    }, 2000);
  });

  client.on('error', (err) => {
    console.error('❌ IoT Simulator MQTT Error:', err.message);
  });
}

module.exports = { startSimulator };
