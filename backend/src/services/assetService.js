const { Asset, IotDevice, TelemetryData } = require('../models');
const redisClient = require('../config/redis');

class AssetService {
  async getAssets(workshopId) {
    // Fetch assets along with their IoT devices
    const assets = await Asset.findAll({
      where: { workshop_id: workshopId },
      include: [{
        model: IotDevice,
        as: 'devices'
      }]
    });

    // Map latest sensor data from Redis cache
    const enrichedAssets = await Promise.all(assets.map(async (asset) => {
      // Find the first device (or default to null)
      const device = asset.devices && asset.devices.length > 0 ? asset.devices[0] : null;
      let telemetry = {};

      if (device) {
        const redisKey = `latest:device:${device.id}`;
        try {
          const cachedTelemetry = await redisClient.hGetAll(redisKey);
          if (cachedTelemetry && Object.keys(cachedTelemetry).length > 0) {
            Object.keys(cachedTelemetry).forEach(attr => {
              telemetry[attr] = parseFloat(cachedTelemetry[attr]) || cachedTelemetry[attr];
            });
          }
        } catch (err) {
          console.error(`⚠️ Redis error reading key ${redisKey}:`, err.message);
        }
      }

      // Convert asset to plain object to attach custom fields
      const assetJson = asset.toJSON();
      delete assetJson.devices; // remove raw association array from response

      return {
        ...assetJson,
        device: device ? { id: device.id, protocol: device.protocol, status: device.status } : null,
        telemetry
      };
    }));

    return enrichedAssets;
  }

  async getTelemetryHistory(deviceId, attribute = 'temperature', limit = 50) {
    const records = await TelemetryData.findAll({
      where: {
        device_id: deviceId,
        attribute
      },
      attributes: ['timestamp', 'value'],
      order: [['timestamp', 'DESC']],
      limit: parseInt(limit)
    });

    // Return in chronological order
    return records.map(r => r.toJSON()).reverse();
  }
}

module.exports = new AssetService();
