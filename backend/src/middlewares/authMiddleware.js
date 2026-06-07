const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Extract token from "Bearer <token>"

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Vui lòng cung cấp mã đăng nhập (Access token is required).'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'sg3d_jwt_secret_key_2026', (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: 'Mã đăng nhập không hợp lệ hoặc đã hết hạn (Invalid or expired token).'
      });
    }

    req.user = user;
    next();
  });
};

const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Bạn không có quyền thực hiện chức năng này (Access denied: insufficient permissions).'
      });
    }
    next();
  };
};

module.exports = {
  authenticateToken,
  requireRoles
};
