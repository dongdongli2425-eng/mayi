const Config = require('../models/Config');

const authMiddleware = async (req, res, next) => {
  try {
    const adminPassword = req.headers['x-admin-password'];
    
    if (!adminPassword) {
      return res.status(401).json({
        code: 401,
        message: '请提供管理员密码',
        data: null
      });
    }
    
    const config = await Config.findOne({ key: 'admin_password' });
    const correctPassword = config ? config.value : 'admin123';
    
    if (adminPassword !== correctPassword) {
      return res.status(401).json({
        code: 401,
        message: '管理员密码错误',
        data: null
      });
    }
    
    next();
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '认证失败',
      data: null
    });
  }
};

module.exports = authMiddleware;
