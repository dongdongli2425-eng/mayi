const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Hunter = require('../models/Hunter');
const Order = require('../models/Order');
const Banner = require('../models/Banner');
const Config = require('../models/Config');

// 获取上架商品列表
router.get('/products', async (req, res) => {
  try {
    const { category, isActivity } = req.query;
    const query = { isActive: true };
    
    if (category) {
      query.category = category;
    }
    if (isActivity === 'true') {
      query.isActivity = true;
    }
    
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json({ code: 200, data: products, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 获取商品详情
router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ code: 404, message: '商品不存在', data: null });
    }
    res.json({ code: 200, data: product, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 获取上架打手列表
router.get('/hunters', async (req, res) => {
  try {
    const { gender, keyword } = req.query;
    const query = { isActive: true };
    
    if (gender && gender !== 'all') {
      query.gender = gender;
    }
    if (keyword) {
      query.nickname = { $regex: keyword, $options: 'i' };
    }
    
    const hunters = await Hunter.find(query).sort({ orderCount: -1 });
    res.json({ code: 200, data: hunters, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 获取打手详情
router.get('/hunters/:id', async (req, res) => {
  try {
    const hunter = await Hunter.findById(req.params.id);
    if (!hunter) {
      return res.status(404).json({ code: 404, message: '打手不存在', data: null });
    }
    res.json({ code: 200, data: hunter, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 创建用户订单
router.post('/orders', async (req, res) => {
  try {
    const { phone, age, productId, hunterId, remark } = req.body;
    
    // 验证年龄
    const minAgeConfig = await Config.findOne({ key: 'min_age' });
    const minAge = minAgeConfig ? minAgeConfig.value : 18;
    
    if (age < minAge) {
      return res.status(400).json({ 
        code: 400, 
        message: `年龄限制：需年满${minAge}岁`, 
        data: null 
      });
    }
    
    // 获取商品和打手信息
    const product = await Product.findById(productId);
    const hunter = await Hunter.findById(hunterId);
    
    if (!product || !hunter) {
      return res.status(404).json({ 
        code: 404, 
        message: '商品或打手不存在', 
        data: null 
      });
    }
    
    // 生成订单号
    const orderId = await Order.generateOrderId();
    
    // 手机号脱敏
    const maskedPhone = phone.substring(0, 3) + '****' + phone.substring(7);
    
    const order = new Order({
      orderId,
      phone,
      age,
      productId,
      hunterId,
      product: {
        name: product.name,
        price: product.price
      },
      hunter: {
        nickname: hunter.nickname,
        avatar: hunter.avatar
      },
      remark: remark || '',
      source: 'user'
    });
    
    await order.save();
    
    // 更新商品销量
    await Product.findByIdAndUpdate(productId, { $inc: { salesCount: 1 } });
    
    res.json({
      code: 200,
      data: {
        orderId: order.orderId,
        phone: maskedPhone,
        product: order.product,
        hunter: order.hunter,
        status: order.status,
        createdAt: order.createdAt
      },
      message: '下单成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 按手机号查询订单
router.get('/orders/phone/:phone', async (req, res) => {
  try {
    const orders = await Order.find({ phone: req.params.phone })
      .sort({ createdAt: -1 });
    res.json({ code: 200, data: orders, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 获取 Banner 列表
router.get('/banners', async (req, res) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ sort: 1 });
    res.json({ code: 200, data: banners, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 获取平台配置
router.get('/config', async (req, res) => {
  try {
    const configs = await Config.find({});
    const configMap = {};
    configs.forEach(config => {
      configMap[config.key] = config.value;
    });
    res.json({ code: 200, data: configMap, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

module.exports = router;
