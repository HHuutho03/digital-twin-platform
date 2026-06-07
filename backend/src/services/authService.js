const { User } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthService {
  async login(username, password) {
    const user = await User.findOne({
      where: { username }
    });

    if (!user) {
      throw new Error('Tên tài khoản không tồn tại!');
    }

    // Verify password using bcrypt (with legacy plain-text fallback)
    let isMatch = false;
    if (user.password_hash.startsWith('$2a$') || user.password_hash.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, user.password_hash);
    } else {
      isMatch = (password === user.password_hash);
    }

    if (!isMatch) {
      throw new Error('Mật khẩu không chính xác!');
    }

    // Sign JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        workshop_id: user.workshop_id
      },
      process.env.JWT_SECRET || 'sg3d_jwt_secret_key_2026',
      { expiresIn: '24h' }
    );

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        workshop_id: user.workshop_id
      },
      token
    };
  }

  async register({ username, email, password, role, workshop_id }) {
    // Check if username or email already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ username }, { email }]
      }
    });

    if (existingUser) {
      throw new Error('Tên tài khoản hoặc email đã tồn tại!');
    }

    // Hash password with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      workshop_id: workshop_id || 1,
      username,
      email,
      password_hash: passwordHash,
      role: role || 'VIEWER',
      is_active: 1
    });

    return {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      workshop_id: newUser.workshop_id
    };
  }
}

module.exports = new AuthService();
