const factoryService = require('../services/factoryService');

exports.getFactories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { factories, meta } = await factoryService.getFactories(page, limit);
    res.json({
      success: true,
      data: factories,
      meta
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

exports.getWorkshops = async (req, res) => {
  const { factoryId } = req.params;
  try {
    const workshops = await factoryService.getWorkshops(factoryId);
    res.json({
      success: true,
      data: workshops
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
