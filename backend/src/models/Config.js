const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  description: {
    type: String,
    default: ''
  }
});

// 初始化默认配置
configSchema.statics.initDefaults = async function() {
  const defaults = [
    { key: 'admin_password', value: 'admin123', description: '管理员密码' },
    { key: 'min_age', value: 18, description: '最小年龄限制' },
    { key: 'platform_name', value: '蚂蚁电竞陪玩', description: '平台名称' },
    { key: 'platform_notice', value: '欢迎使用蚂蚁电竞陪玩平台', description: '平台公告' }
  ];
  
  for (const config of defaults) {
    await this.findOneAndUpdate(
      { key: config.key },
      config,
      { upsert: true, new: true }
    );
  }
};

module.exports = mongoose.model('Config', configSchema);
