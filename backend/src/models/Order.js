const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true,
    min: 18
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  hunterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hunter'
  },
  product: {
    name: String,
    price: Number
  },
  hunter: {
    nickname: String,
    avatar: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  remark: {
    type: String,
    default: ''
  },
  evidence: {
    type: String,
    default: ''
  },
  source: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 生成订单号：ORD + 日期 + 序号
orderSchema.statics.generateOrderId = async function() {
  const today = new Date();
  const dateStr = today.getFullYear().toString() +
    (today.getMonth() + 1).toString().padStart(2, '0') +
    today.getDate().toString().padStart(2, '0');
  
  const prefix = `ORD${dateStr}`;
  
  // 查找今天最大的订单号
  const lastOrder = await this.findOne(
    { orderId: { $regex: `^${prefix}` } },
    { orderId: 1 },
    { sort: { orderId: -1 } }
  );
  
  let sequence = 1;
  if (lastOrder) {
    const lastSequence = parseInt(lastOrder.orderId.substring(prefix.length));
    sequence = lastSequence + 1;
  }
  
  return `${prefix}${sequence.toString().padStart(3, '0')}`;
};

module.exports = mongoose.model('Order', orderSchema);
