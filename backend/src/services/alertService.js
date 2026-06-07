const { Alert, Asset } = require('../models');

class AlertService {
  async getAlerts(page = 1, limit = 50) {
    const offset = (page - 1) * limit;

    const { count, rows } = await Alert.findAndCountAll({
      include: [
        { model: Asset, as: 'asset', attributes: ['name'] }
      ],
      order: [['triggered_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const formattedAlerts = rows.map(al => {
      const json = al.toJSON();
      return {
        ...json,
        asset_name: json.asset ? json.asset.name : null,
        asset: undefined
      };
    });

    return {
      alerts: formattedAlerts,
      meta: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    };
  }
}

module.exports = new AlertService();
