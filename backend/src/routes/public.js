const express = require('express');
const store = require('../data/store');

const router = express.Router();

router.get('/products', async (req, res) => {
  try {
    const { category, isActivity } = req.query;
    let products = store.list('products').filter((item) => item.isActive);

    if (category) {
      products = products.filter((item) => item.category === category);
    }
    if (isActivity === 'true') {
      products = products.filter((item) => item.isActivity);
    }

    products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ code: 200, data: products, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const product = store.getById('products', req.params.id);
    if (!product) {
      return res.status(404).json({ code: 404, message: '商品不存在', data: null });
    }
    res.json({ code: 200, data: product, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/hunters', async (req, res) => {
  try {
    const { gender, keyword } = req.query;
    let hunters = store.list('hunters').filter((item) => item.isActive);

    if (gender && gender !== 'all') {
      hunters = hunters.filter((item) => item.gender === gender);
    }
    if (keyword) {
      const normalizedKeyword = keyword.toLowerCase();
      hunters = hunters.filter((item) => item.nickname.toLowerCase().includes(normalizedKeyword));
    }

    hunters.sort((a, b) => b.orderCount - a.orderCount);
    res.json({ code: 200, data: hunters, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/hunters/:id', async (req, res) => {
  try {
    const hunter = store.getById('hunters', req.params.id);
    if (!hunter) {
      return res.status(404).json({ code: 404, message: '打手不存在', data: null });
    }
    res.json({ code: 200, data: hunter, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const { phone, age, productId, hunterId, remark } = req.body;
    const minAge = Number(store.getConfig('min_age', 18));

    if (Number(age) < minAge) {
      return res.status(400).json({ code: 400, message: `年龄限制：需年满${minAge}岁`, data: null });
    }

    const product = store.getById('products', productId);
    const hunter = store.getById('hunters', hunterId);

    if (!product || !hunter) {
      return res.status(404).json({ code: 404, message: '商品或打手不存在', data: null });
    }

    const order = store.createOrder({
      phone,
      age: Number(age),
      productId,
      hunterId,
      product: { name: product.name, price: product.price },
      hunter: { nickname: hunter.nickname, avatar: hunter.avatar },
      remark: remark || '',
      source: 'user'
    });

    store.update('products', productId, { salesCount: Number(product.salesCount || 0) + 1 });

    const maskedPhone = phone.substring(0, 3) + '****' + phone.substring(7);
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

router.get('/orders/phone/:phone', async (req, res) => {
  try {
    const orders = store
      .list('orders')
      .filter((item) => item.phone === req.params.phone)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ code: 200, data: orders, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/banners', async (req, res) => {
  try {
    const banners = store
      .list('banners')
      .filter((item) => item.isActive)
      .sort((a, b) => a.sort - b.sort);
    res.json({ code: 200, data: banners, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/config', async (req, res) => {
  try {
    const configMap = {};
    store.list('configs').forEach((item) => {
      configMap[item.key] = item.value;
    });
    res.json({ code: 200, data: configMap, message: '成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

module.exports = router;
