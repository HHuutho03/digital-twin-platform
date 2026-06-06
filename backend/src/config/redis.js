const redis = require('redis');
require('dotenv').config();

const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
});

client.on('error', (err) => console.error('❌ Redis Client Error:', err));
client.on('connect', () => console.log('✅ Redis connecting...'));
client.on('ready', () => console.log('✅ Redis client ready.'));

(async () => {
  try {
    await client.connect();
  } catch (err) {
    console.error('❌ Redis Connection Failed:', err.message);
  }
})();

module.exports = client;
