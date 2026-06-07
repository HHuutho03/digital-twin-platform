const { Factory, Workshop } = require('../models');

class FactoryService {
  async getFactories(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Factory.findAndCountAll({
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return {
      factories: rows,
      meta: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  async getWorkshops(factoryId) {
    return await Workshop.findAll({
      where: { factory_id: factoryId }
    });
  }
}

module.exports = new FactoryService();
