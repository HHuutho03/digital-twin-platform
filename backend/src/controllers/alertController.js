const alertService = require('../services/alertService');

exports.getAlerts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const { alerts, meta } = await alertService.getAlerts(page, limit);
    res.json({
      success: true,
      data: alerts,
      meta
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
