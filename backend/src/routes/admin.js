const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const store = require('../data/store');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const uploadDir = path.join(__dirname, '../../../uploads');
    let subDir = 'others';

    if (file.fieldname === 'avatar') {
      subDir = 'avatars';
    } else if (file.fieldname === 'productImage') {
      subDir = 'products';
    } else if (file.fieldname === 'evidence') {
      subDir = 'orders';
    } else if (file.fieldname === 'bannerImage') {
      subDir = 'products';
    }

    const fullPath = path.join(uploadDir, subDir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    cb(null, fullPath);
  },
  filename(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
      return;
    }
    cb(new Error('只允许上传图片文件'));
  }
});

router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;
    const correctPassword = store.getConfig('admin_password', 'admin123');
    if (password === correctPassword) {
      res.json({ code: 200, message: '登录成功', data: { success: true } });
      return;
    }
    res.status(401).json({ code: 401, message: '密码错误', data: null });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.use(authMiddleware);

router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ code: 400, message: '请选择文件', data: null });
      return;
    }
    const relativePath = req.file.path.replace(/.*uploads/, '/uploads');
    res.json({ code: 200, data: { url: relativePath }, message: '上传成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/hunters', async (req, res) => {
  const hunters = store.list('hunters').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ code: 200, data: hunters, message: '成功' });
});

router.post('/hunters', upload.single('avatar'), async (req, res) => {
  const hunterData = { ...req.body };
  if (req.file) {
    hunterData.avatar = req.file.path.replace(/.*uploads/, '/uploads');
  }
  hunterData.score = Number(hunterData.score || 0);
  hunterData.orderCount = Number(hunterData.orderCount || 0);
  hunterData.isOnline = hunterData.isOnline === true || hunterData.isOnline === 'true';
  hunterData.isActive = hunterData.isActive !== false && hunterData.isActive !== 'false';
  const hunter = store.create('hunters', hunterData);
  res.json({ code: 200, data: hunter, message: '创建成功' });
});

router.put('/hunters/:id', upload.single('avatar'), async (req, res) => {
  const updateData = { ...req.body };
  if (req.file) {
    updateData.avatar = req.file.path.replace(/.*uploads/, '/uploads');
  }
  if (updateData.score !== undefined) {
    updateData.score = Number(updateData.score || 0);
  }
  if (updateData.orderCount !== undefined) {
    updateData.orderCount = Number(updateData.orderCount || 0);
  }
  if (updateData.isOnline !== undefined) {
    updateData.isOnline = updateData.isOnline === true || updateData.isOnline === 'true';
  }
  if (updateData.isActive !== undefined) {
    updateData.isActive = updateData.isActive === true || updateData.isActive === 'true';
  }
  const hunter = store.update('hunters', req.params.id, updateData);
  if (!hunter) {
    res.status(404).json({ code: 404, message: '打手不存在', data: null });
    return;
  }
  res.json({ code: 200, data: hunter, message: '更新成功' });
});

router.delete('/hunters/:id', async (req, res) => {
  const hunter = store.update('hunters', req.params.id, { isActive: false });
  if (!hunter) {
    res.status(404).json({ code: 404, message: '打手不存在', data: null });
    return;
  }
  res.json({ code: 200, data: hunter, message: '删除成功' });
});

router.get('/products', async (req, res) => {
  const products = store.list('products').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ code: 200, data: products, message: '成功' });
});

router.post('/products', upload.array('productImage', 5), async (req, res) => {
  const productData = { ...req.body };
  if (req.files && req.files.length > 0) {
    productData.images = req.files.map((file) => file.path.replace(/.*uploads/, '/uploads'));
  }
  productData.price = Number(productData.price || 0);
  productData.originalPrice = Number(productData.originalPrice || 0);
  productData.salesCount = Number(productData.salesCount || 0);
  productData.isActive = productData.isActive !== false && productData.isActive !== 'false';
  productData.isActivity = productData.isActivity === true || productData.isActivity === 'true';
  const product = store.create('products', productData);
  res.json({ code: 200, data: product, message: '创建成功' });
});

router.put('/products/:id', upload.array('productImage', 5), async (req, res) => {
  const updateData = { ...req.body };
  if (req.files && req.files.length > 0) {
    updateData.images = req.files.map((file) => file.path.replace(/.*uploads/, '/uploads'));
  }
  if (updateData.price !== undefined) {
    updateData.price = Number(updateData.price || 0);
  }
  if (updateData.originalPrice !== undefined) {
    updateData.originalPrice = Number(updateData.originalPrice || 0);
  }
  if (updateData.salesCount !== undefined) {
    updateData.salesCount = Number(updateData.salesCount || 0);
  }
  if (updateData.isActive !== undefined) {
    updateData.isActive = updateData.isActive === true || updateData.isActive === 'true';
  }
  if (updateData.isActivity !== undefined) {
    updateData.isActivity = updateData.isActivity === true || updateData.isActivity === 'true';
  }
  const product = store.update('products', req.params.id, updateData);
  if (!product) {
    res.status(404).json({ code: 404, message: '商品不存在', data: null });
    return;
  }
  res.json({ code: 200, data: product, message: '更新成功' });
});

router.delete('/products/:id', async (req, res) => {
  const product = store.remove('products', req.params.id);
  if (!product) {
    res.status(404).json({ code: 404, message: '商品不存在', data: null });
    return;
  }
  res.json({ code: 200, data: product, message: '删除成功' });
});

router.get('/orders', async (req, res) => {
  const { status } = req.query;
  let orders = store.list('orders');
  if (status) {
    orders = orders.filter((item) => item.status === status);
  }
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ code: 200, data: orders, message: '成功' });
});

router.post('/orders', async (req, res) => {
  const { phone, productId, hunterId, remark } = req.body;
  const product = store.getById('products', productId);
  const hunter = store.getById('hunters', hunterId);
  if (!product || !hunter) {
    res.status(404).json({ code: 404, message: '商品或打手不存在', data: null });
    return;
  }
  const order = store.createOrder({
    phone,
    age: 18,
    productId,
    hunterId,
    product: { name: product.name, price: product.price },
    hunter: { nickname: hunter.nickname, avatar: hunter.avatar },
    remark: remark || '',
    source: 'admin'
  });
  res.json({ code: 200, data: order, message: '创建成功' });
});

router.put('/orders/:id', upload.single('evidence'), async (req, res) => {
  const updateData = { ...req.body };
  if (req.file) {
    updateData.evidence = req.file.path.replace(/.*uploads/, '/uploads');
  }
  const order = store.update('orders', req.params.id, updateData);
  if (!order) {
    res.status(404).json({ code: 404, message: '订单不存在', data: null });
    return;
  }
  res.json({ code: 200, data: order, message: '更新成功' });
});

router.get('/banners', async (req, res) => {
  const banners = store.list('banners').sort((a, b) => a.sort - b.sort);
  res.json({ code: 200, data: banners, message: '成功' });
});

router.post('/banners', upload.single('bannerImage'), async (req, res) => {
  const bannerData = { ...req.body };
  if (req.file) {
    bannerData.image = req.file.path.replace(/.*uploads/, '/uploads');
  }
  bannerData.sort = Number(bannerData.sort || 0);
  bannerData.isActive = bannerData.isActive !== false && bannerData.isActive !== 'false';
  const banner = store.create('banners', bannerData);
  res.json({ code: 200, data: banner, message: '创建成功' });
});

router.put('/banners/:id', upload.single('bannerImage'), async (req, res) => {
  const updateData = { ...req.body };
  if (req.file) {
    updateData.image = req.file.path.replace(/.*uploads/, '/uploads');
  }
  if (updateData.sort !== undefined) {
    updateData.sort = Number(updateData.sort || 0);
  }
  if (updateData.isActive !== undefined) {
    updateData.isActive = updateData.isActive === true || updateData.isActive === 'true';
  }
  const banner = store.update('banners', req.params.id, updateData);
  if (!banner) {
    res.status(404).json({ code: 404, message: 'Banner不存在', data: null });
    return;
  }
  res.json({ code: 200, data: banner, message: '更新成功' });
});

router.delete('/banners/:id', async (req, res) => {
  const banner = store.remove('banners', req.params.id);
  if (!banner) {
    res.status(404).json({ code: 404, message: 'Banner不存在', data: null });
    return;
  }
  res.json({ code: 200, data: banner, message: '删除成功' });
});

router.get('/config', async (req, res) => {
  res.json({ code: 200, data: store.list('configs'), message: '成功' });
});

router.put('/config', async (req, res) => {
  const { key, value } = req.body;
  const config = store.setConfig(key, value);
  res.json({ code: 200, data: config, message: '更新成功' });
});

module.exports = router;
