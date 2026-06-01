const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Hunter = require('../models/Hunter');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Banner = require('../models/Banner');
const Config = require('../models/Config');
const authMiddleware = require('../middleware/auth');

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../../uploads');
    let subDir = 'others';
    
    if (file.fieldname === 'avatar') {
      subDir = 'avatars';
    } else if (file.fieldname === 'productImage') {
      subDir = 'products';
    } else if (file.fieldname === 'evidence') {
      subDir = 'orders';
    }
    
    const fullPath = path.join(uploadDir, subDir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    
    cb(null, fullPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件'));
    }
  }
});

// 应用认证中间件
router.use(authMiddleware);

// 管理员登录验证
router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;
    const config = await Config.findOne({ key: 'admin_password' });
    const correctPassword = config ? config.value : 'admin123';
    
    if (password === correctPassword) {
      res.json({ code: 200, message: '登录成功', data: { success: true } });
    } else {
      res.status(401).json({ code: 401, message: '密码错误', data: null });
    }
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 图片上传
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ code: 400, message: '请选择文件', data: null });
    }
    
    const relativePath = req.file.path.replace(/.*uploads/, '/uploads');
    res.json({
      code: 200,
      data: { url: relativePath },
      message: '上传成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 打手管理 - 获取所有打手
router.get('/hunters', async (req, res) => {
  try {
    const hunters = await Hunter.find({}).sort({ createdAt: -1 });
    res.json({ code: 200, data: hunters, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 打手管理 - 创建打手
router.post('/hunters', upload.single('avatar'), async (req, res) => {
  try {
    const hunterData = req.body;
    
    if (req.file) {
      hunterData.avatar = req.file.path.replace(/.*uploads/, '/uploads');
    }
    
    const hunter = new Hunter(hunterData);
    await hunter.save();
    
    res.json({ code: 200, data: hunter, message: '创建成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 打手管理 - 更新打手
router.put('/hunters/:id', upload.single('avatar'), async (req, res) => {
  try {
    const updateData = req.body;
    
    if (req.file) {
      updateData.avatar = req.file.path.replace(/.*uploads/, '/uploads');
    }
    
    const hunter = await Hunter.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!hunter) {
      return res.status(404).json({ code: 404, message: '打手不存在', data: null });
    }
    
    res.json({ code: 200, data: hunter, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 打手管理 - 删除打手（软删除）
router.delete('/hunters/:id', async (req, res) => {
  try {
    const hunter = await Hunter.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!hunter) {
      return res.status(404).json({ code: 404, message: '打手不存在', data: null });
    }
    
    res.json({ code: 200, data: hunter, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 商品管理 - 获取所有商品
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json({ code: 200, data: products, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 商品管理 - 创建商品
router.post('/products', upload.array('productImage', 5), async (req, res) => {
  try {
    const productData = req.body;
    
    if (req.files && req.files.length > 0) {
      productData.images = req.files.map(file => 
        file.path.replace(/.*uploads/, '/uploads')
      );
    }
    
    const product = new Product(productData);
    await product.save();
    
    res.json({ code: 200, data: product, message: '创建成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 商品管理 - 更新商品
router.put('/products/:id', upload.array('productImage', 5), async (req, res) => {
  try {
    const updateData = req.body;
    
    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map(file => 
        file.path.replace(/.*uploads/, '/uploads')
      );
    }
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ code: 404, message: '商品不存在', data: null });
    }
    
    res.json({ code: 200, data: product, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 商品管理 - 删除商品
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ code: 404, message: '商品不存在', data: null });
    }
    
    res.json({ code: 200, data: product, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 订单管理 - 获取所有订单
router.get('/orders', async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json({ code: 200, data: orders, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 订单管理 - 手动创建订单
router.post('/orders', async (req, res) => {
  try {
    const { phone, productId, hunterId, remark } = req.body;
    
    const product = await Product.findById(productId);
    const hunter = await Hunter.findById(hunterId);
    
    if (!product || !hunter) {
      return res.status(404).json({ 
        code: 404, 
        message: '商品或打手不存在', 
        data: null 
      });
    }
    
    const orderId = await Order.generateOrderId();
    
    const order = new Order({
      orderId,
      phone,
      age: 18, // 管理员创建默认满足年龄要求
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
      source: 'admin'
    });
    
    await order.save();
    
    res.json({ code: 200, data: order, message: '创建成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 订单管理 - 更新订单
router.put('/orders/:id', upload.single('evidence'), async (req, res) => {
  try {
    const updateData = req.body;
    
    if (req.file) {
      updateData.evidence = req.file.path.replace(/.*uploads/, '/uploads');
    }
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ code: 404, message: '订单不存在', data: null });
    }
    
    res.json({ code: 200, data: order, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// Banner 管理 - 获取所有 Banner
router.get('/banners', async (req, res) => {
  try {
    const banners = await Banner.find({}).sort({ sort: 1 });
    res.json({ code: 200, data: banners, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// Banner 管理 - 创建 Banner
router.post('/banners', upload.single('bannerImage'), async (req, res) => {
  try {
    const bannerData = req.body;
    
    if (req.file) {
      bannerData.image = req.file.path.replace(/.*uploads/, '/uploads');
    }
    
    const banner = new Banner(bannerData);
    await banner.save();
    
    res.json({ code: 200, data: banner, message: '创建成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// Banner 管理 - 更新 Banner
router.put('/banners/:id', upload.single('bannerImage'), async (req, res) => {
  try {
    const updateData = req.body;
    
    if (req.file) {
      updateData.image = req.file.path.replace(/.*uploads/, '/uploads');
    }
    
    const banner = await Banner.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!banner) {
      return res.status(404).json({ code: 404, message: 'Banner不存在', data: null });
    }
    
    res.json({ code: 200, data: banner, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// Banner 管理 - 删除 Banner
router.delete('/banners/:id', async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    
    if (!banner) {
      return res.status(404).json({ code: 404, message: 'Banner不存在', data: null });
    }
    
    res.json({ code: 200, data: banner, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 配置管理 - 获取配置
router.get('/config', async (req, res) => {
  try {
    const configs = await Config.find({});
    res.json({ code: 200, data: configs, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

// 配置管理 - 更新配置
router.put('/config', async (req, res) => {
  try {
    const { key, value } = req.body;
    
    const config = await Config.findOneAndUpdate(
      { key },
      { value },
      { new: true, upsert: true }
    );
    
    res.json({ code: 200, data: config, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

module.exports = router;
