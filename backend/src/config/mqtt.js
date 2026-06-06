const mqtt = require('mqtt');
require('dotenv').config();

const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://127.0.0.1:1883';
const client = mqtt.connect(brokerUrl);

client.on('connect', () => {
  console.log('✅ MQTT Broker connected successfully.');
  
  // Subscribe to telemetry topics for all devices
  client.subscribe('telemetry/+', (err) => {
    if (err) {
      console.error('❌ Failed to subscribe to telemetry/+', err);
    } else {
      console.log('📡 Subscribed to topic: telemetry/+');
    }
  });
});

client.on('error', (err) => {
  console.error('❌ MQTT Broker connection error:', err.message);
});

module.exports = client;
