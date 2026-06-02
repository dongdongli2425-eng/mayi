const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dataDir = path.join(__dirname);
const dataFile = path.join(dataDir, 'demo-db.json');

function createId() {
  return crypto.randomUUID().replace(/-/g, '');
}

function todayPrefix() {
  const today = new Date();
  return `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
}

function createDefaultData() {
  return {
    configs: [
      { _id: createId(), key: 'admin_password', value: 'admin123', description: '管理员密码' },
      { _id: createId(), key: 'min_age', value: 18, description: '最小年龄限制' },
      { _id: createId(), key: 'platform_name', value: '蚂蚁电竞陪玩', description: '平台名称' },
      { _id: createId(), key: 'platform_notice', value: '欢迎使用蚂蚁电竞陪玩平台', description: '平台公告' }
    ],
    banners: [
      { _id: createId(), title: '新人首单立减 20 元', image: '/placeholder.png', link: '/', sort: 1, isActive: true, createdAt: new Date().toISOString() },
      { _id: createId(), title: '深夜车队专区限时开放', image: '/placeholder.png', link: '/zone', sort: 2, isActive: true, createdAt: new Date().toISOString() },
      { _id: createId(), title: '热门打手在线接单', image: '/placeholder.png', link: '/hunter', sort: 3, isActive: true, createdAt: new Date().toISOString() }
    ],
    hunters: [
      { _id: createId(), nickname: '蚂蚁-小夜', avatar: '/avatar-default.png', gender: 'female', city: '上海市', title: '全能气氛组', description: '声音温柔，沟通积极，擅长组排节奏控制。', game: '三角洲行动', score: 2210, orderCount: 356, isOnline: true, isActive: true, createdAt: new Date().toISOString() },
      { _id: createId(), nickname: '蚂蚁-北川', avatar: '/avatar-default.png', gender: 'male', city: '武汉市', title: '航天枪神', description: '枪法稳定，指挥明确，适合冲分和任务车。', game: '无畏契约', score: 2388, orderCount: 412, isOnline: true, isActive: true, createdAt: new Date().toISOString() },
      { _id: createId(), nickname: '蚂蚁-阿柚', avatar: '/avatar-default.png', gender: 'female', city: '杭州市', title: '甜妹野王', description: '娱乐与强度兼顾，适合轻松开黑和连麦陪玩。', game: '王者荣耀', score: 1986, orderCount: 287, isOnline: false, isActive: true, createdAt: new Date().toISOString() },
      { _id: createId(), nickname: '蚂蚁-重岳', avatar: '/avatar-default.png', gender: 'male', city: '成都市', title: '监狱长', description: '主打高压冲分局，心态稳，擅长逆风翻盘。', game: 'CS2', score: 2450, orderCount: 188, isOnline: true, isActive: true, createdAt: new Date().toISOString() },
      { _id: createId(), nickname: '蚂蚁-星夏', avatar: '/avatar-default.png', gender: 'female', city: '广州市', title: '活动特邀', description: '周末限时在线，适合活动专区和短时冲榜。', game: '永劫无间', score: 2108, orderCount: 96, isOnline: true, isActive: true, createdAt: new Date().toISOString() }
    ],
    products: [
      { _id: createId(), name: '王牌四排上分 2 小时', price: 68, originalPrice: 88, description: '稳定沟通，节奏清晰，适合晚上开黑上分。', duration: '2小时', category: '热门', images: ['/placeholder.png'], isActive: true, isActivity: true, salesCount: 126, createdAt: new Date().toISOString() },
      { _id: createId(), name: '三角洲行动 指挥陪练', price: 98, originalPrice: 128, description: '路线讲解、资源点教学、实战复盘一套带走。', duration: '3小时', category: '端游', images: ['/placeholder.png'], isActive: true, isActivity: false, salesCount: 73, createdAt: new Date().toISOString() },
      { _id: createId(), name: '深夜娱乐车队', price: 52, originalPrice: 66, description: '轻松聊天，主打陪伴和气氛，适合休闲玩家。', duration: '90分钟', category: '手游', images: ['/placeholder.png'], isActive: true, isActivity: true, salesCount: 214, createdAt: new Date().toISOString() },
      { _id: createId(), name: '新游开荒陪玩', price: 118, originalPrice: 148, description: '新版本思路梳理，任务流程带打，快速上手。', duration: '3小时', category: '新游', images: ['/placeholder.png'], isActive: true, isActivity: false, salesCount: 39, createdAt: new Date().toISOString() }
    ],
    orders: []
  };
}

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(createDefaultData(), null, 2));
  }
}

function readDb() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function list(collection) {
  return readDb()[collection] || [];
}

function getById(collection, id) {
  return list(collection).find((item) => item._id === id) || null;
}

function create(collection, payload) {
  const db = readDb();
  const item = { _id: createId(), createdAt: new Date().toISOString(), ...payload };
  db[collection].push(item);
  writeDb(db);
  return item;
}

function update(collection, id, payload) {
  const db = readDb();
  const index = db[collection].findIndex((item) => item._id === id);
  if (index === -1) {
    return null;
  }
  db[collection][index] = { ...db[collection][index], ...payload };
  writeDb(db);
  return db[collection][index];
}

function remove(collection, id) {
  const db = readDb();
  const index = db[collection].findIndex((item) => item._id === id);
  if (index === -1) {
    return null;
  }
  const [item] = db[collection].splice(index, 1);
  writeDb(db);
  return item;
}

function setConfig(key, value) {
  const db = readDb();
  const existing = db.configs.find((item) => item.key === key);
  if (existing) {
    existing.value = value;
  } else {
    db.configs.push({ _id: createId(), key, value, description: '' });
  }
  writeDb(db);
  return db.configs.find((item) => item.key === key);
}

function getConfig(key, fallback = null) {
  const value = list('configs').find((item) => item.key === key);
  return value ? value.value : fallback;
}

function createOrder(payload) {
  const db = readDb();
  const prefix = `ORD${todayPrefix()}`;
  const last = db.orders
    .filter((item) => item.orderId.startsWith(prefix))
    .sort((a, b) => b.orderId.localeCompare(a.orderId))[0];
  const seq = last ? Number(last.orderId.slice(prefix.length)) + 1 : 1;
  const order = {
    _id: createId(),
    orderId: `${prefix}${String(seq).padStart(3, '0')}`,
    status: 'pending',
    evidence: '',
    createdAt: new Date().toISOString(),
    ...payload
  };
  db.orders.push(order);
  writeDb(db);
  return order;
}

module.exports = {
  ensureDataFile,
  list,
  getById,
  create,
  update,
  remove,
  getConfig,
  setConfig,
  createOrder,
  readDb,
  writeDb
};
