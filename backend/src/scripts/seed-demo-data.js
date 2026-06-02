const mongoose = require('mongoose');
const path = require('path');

const Product = require('../models/Product');
const Hunter = require('../models/Hunter');
const Banner = require('../models/Banner');
const Config = require('../models/Config');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gaming-companion';

const placeholderImage = '/placeholder.png';
const defaultAvatar = '/avatar-default.png';

const products = [
  {
    name: '王牌四排上分 2 小时',
    price: 68,
    originalPrice: 88,
    description: '稳定沟通，节奏清晰，适合晚上开黑上分。',
    duration: '2小时',
    category: '热门',
    images: [placeholderImage],
    isActive: true,
    isActivity: true,
    salesCount: 126
  },
  {
    name: '三角洲行动 指挥陪练',
    price: 98,
    originalPrice: 128,
    description: '路线讲解、资源点教学、实战复盘一套带走。',
    duration: '3小时',
    category: '端游',
    images: [placeholderImage],
    isActive: true,
    isActivity: false,
    salesCount: 73
  },
  {
    name: '深夜娱乐车队',
    price: 52,
    originalPrice: 66,
    description: '轻松聊天，主打陪伴和气氛，适合休闲玩家。',
    duration: '90分钟',
    category: '手游',
    images: [placeholderImage],
    isActive: true,
    isActivity: true,
    salesCount: 214
  },
  {
    name: '新游开荒陪玩',
    price: 118,
    originalPrice: 148,
    description: '新版本思路梳理，任务流程带打，快速上手。',
    duration: '3小时',
    category: '新游',
    images: [placeholderImage],
    isActive: true,
    isActivity: false,
    salesCount: 39
  }
];

const hunters = [
  {
    nickname: '蚂蚁-小夜',
    avatar: defaultAvatar,
    gender: 'female',
    city: '上海市',
    title: '全能气氛组',
    description: '声音温柔，沟通积极，擅长组排节奏控制。',
    game: '三角洲行动',
    score: 2210,
    orderCount: 356,
    isOnline: true,
    isActive: true
  },
  {
    nickname: '蚂蚁-北川',
    avatar: defaultAvatar,
    gender: 'male',
    city: '武汉市',
    title: '航天枪神',
    description: '枪法稳定，指挥明确，适合冲分和任务车。',
    game: '无畏契约',
    score: 2388,
    orderCount: 412,
    isOnline: true,
    isActive: true
  },
  {
    nickname: '蚂蚁-阿柚',
    avatar: defaultAvatar,
    gender: 'female',
    city: '杭州市',
    title: '甜妹野王',
    description: '娱乐与强度兼顾，适合轻松开黑和连麦陪玩。',
    game: '王者荣耀',
    score: 1986,
    orderCount: 287,
    isOnline: false,
    isActive: true
  },
  {
    nickname: '蚂蚁-重岳',
    avatar: defaultAvatar,
    gender: 'male',
    city: '成都市',
    title: '监狱长',
    description: '主打高压冲分局，心态稳，擅长逆风翻盘。',
    game: 'CS2',
    score: 2450,
    orderCount: 188,
    isOnline: true,
    isActive: true
  },
  {
    nickname: '蚂蚁-星夏',
    avatar: defaultAvatar,
    gender: 'female',
    city: '广州市',
    title: '活动特邀',
    description: '周末限时在线，适合活动专区和短时冲榜。',
    game: '永劫无间',
    score: 2108,
    orderCount: 96,
    isOnline: true,
    isActive: true
  }
];

const banners = [
  {
    title: '新人首单立减 20 元',
    image: placeholderImage,
    link: '/',
    sort: 1,
    isActive: true
  },
  {
    title: '深夜车队专区限时开放',
    image: placeholderImage,
    link: '/zone',
    sort: 2,
    isActive: true
  },
  {
    title: '精选打手在线接单',
    image: placeholderImage,
    link: '/hunter',
    sort: 3,
    isActive: true
  }
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  await Config.initDefaults();

  await Promise.all([
    Product.deleteMany({}),
    Hunter.deleteMany({}),
    Banner.deleteMany({})
  ]);

  const insertedProducts = await Product.insertMany(products);
  const insertedHunters = await Hunter.insertMany(hunters);
  const insertedBanners = await Banner.insertMany(banners);

  console.log(JSON.stringify({
    products: insertedProducts.length,
    hunters: insertedHunters.length,
    banners: insertedBanners.length
  }, null, 2));

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
