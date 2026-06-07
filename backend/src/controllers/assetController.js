const assetService = require('../services/assetService');

exports.getAssets = async (req, res) => {
  const { workshopId } = req.params;
  try {
    const assets = await assetService.getAssets(workshopId);
    res.json({
      success: true,
      data: assets
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

exports.getTelemetryHistory = async (req, res) => {
  const { deviceId } = req.params;
  const { attribute, limit } = req.query;
  try {
    const history = await assetService.getTelemetryHistory(
      deviceId,
      attribute,
      limit ? parseInt(limit) : 50
    );
    res.json({
      success: true,
      data: history
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
