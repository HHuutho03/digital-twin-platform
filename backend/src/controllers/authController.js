const authService = require('../services/authService');

exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await authService.login(username, password);
    res.json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(401).json({
      success: false,
      error: err.message
    });
  }
};

exports.register = async (req, res) => {
  const { username, email, password, role, workshop_id } = req.body;
  try {
    const user = await authService.register({ username, email, password, role, workshop_id });
    res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công!',
      data: user
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};
