# 蚂蚁电竞陪玩平台 技术设计文档

Feature Name: gaming-companion-platform
Updated: 2026-06-01

## 描述

蚂蚁电竞陪玩平台是一个前后端分离的Web应用。用户端无需登录即可浏览、下单、查单；管理员通过密码进入后台，可完全自定义商品、打手、订单，并支持本地图片上传。

## 架构

### 系统架构图

```mermaid
graph TB
    subgraph "用户端"
        A[浏览器] --> B[前端应用<br>Vue 3 + Vite]
    end
    
    subgraph "服务器"
        B --> C[API 网关<br>Nginx]
        C --> D[后端服务<br>Express.js]
        D --> E[(MongoDB)]
        D --> F[文件存储<br>/uploads]
    end
    
    subgraph "管理员端"
        G[浏览器] --> B
    end
```

### 技术栈选择

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | Vue 3 + Vite + Element Plus | 组件化开发，快速构建UI |
| 后端 | Express.js + Mongoose | 轻量级Node.js框架，适合快速开发 |
| 数据库 | MongoDB | 灵活的文档数据库，适合快速迭代 |
| 文件存储 | 本地文件系统 | 存储上传的图片，通过静态资源服务访问 |
| 部署 | Docker + Docker Compose | 容器化部署，简化运维 |

### 项目结构

```
gaming-companion-platform/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── views/           # 页面组件
│   │   │   ├── Shop.vue     # 店铺页
│   │   │   ├── Zone.vue     # 专区页
│   │   │   ├── Hunter.vue   # 挑人页
│   │   │   ├── Product.vue  # 商品详情页
│   │   │   ├── My.vue       # 我的页
│   │   │   └── admin/       # 后台管理页面
│   │   │       ├── Dashboard.vue
│   │   │       ├── HunterManage.vue
│   │   │       ├── ProductManage.vue
│   │   │       ├── OrderManage.vue
│   │   │       ├── RuleManage.vue
│   │   │       └── BannerManage.vue
│   │   ├── components/      # 通用组件
│   │   ├── api/             # API请求封装
│   │   ├── router/          # 路由配置
│   │   └── utils/           # 工具函数
│   └── package.json
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── routes/          # 路由定义
│   │   │   ├── admin.js     # 管理员接口
│   │   │   └── public.js    # 公开接口
│   │   ├── models/          # 数据模型
│   │   │   ├── Hunter.js    # 打手模型
│   │   │   ├── Product.js   # 商品模型
│   │   │   ├── Order.js     # 订单模型
│   │   │   ├── Banner.js    # Banner模型
│   │   │   └── Config.js    # 配置模型
│   │   ├── middleware/      # 中间件
│   │   │   └── auth.js      # 管理员认证
│   │   └── app.js           # 应用入口
│   └── package.json
├── uploads/                  # 上传文件存储
│   ├── avatars/            # 打手头像
│   ├── products/           # 商品图片
│   └── orders/             # 订单凭证
├── docker-compose.yml        # Docker编排
└── nginx.conf                # Nginx配置
```

## 组件和接口

### 前端组件

#### 1. 店铺页 (Shop.vue)

展示所有上架商品，支持分类筛选。

```
Props: none
Events: 
  - @product-click(productId): 用户点击商品卡片
```

#### 2. 挑人页 (Hunter.vue)

展示所有上架打手，支持性别筛选和昵称搜索。

```
Props: none
Events:
  - @order-click(hunterId): 用户点击立即下单

State:
  - gender: 'all' | 'male' | 'female'
  - keyword: string
  - hunters: Hunter[]
```

#### 3. 打手管理页 (admin/HunterManage.vue)

管理员创建、编辑、删除打手。

```
Props: none
Events: none

State:
  - hunters: Hunter[]
  - dialogVisible: boolean
  - formData: HunterForm
```

#### 4. 图片上传组件 (ImageUpload.vue)

通用的图片上传组件，支持预览。

```
Props:
  - modelValue: string (图片URL)
  - accept: string (文件类型限制)
  - action: string (上传接口地址)

Events:
  - @update:modelValue(url): 上传成功后返回URL
```

### 后端API接口

#### 公开接口 (无需认证)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/products | 获取上架商品列表 |
| GET | /api/products/:id | 获取商品详情 |
| GET | /api/hunters | 获取上架打手列表 |
| GET | /api/hunters/:id | 获取打手详情 |
| POST | /api/orders | 创建用户订单 |
| GET | /api/orders/phone/:phone | 按手机号查询订单 |
| GET | /api/banners | 获取Banner列表 |
| GET | /api/config | 获取平台配置 |

#### 管理员接口 (需密码认证)

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /admin/login | 管理员登录验证 |
| GET | /admin/hunters | 获取所有打手 |
| POST | /admin/hunters | 创建打手 |
| PUT | /admin/hunters/:id | 更新打手 |
| DELETE | /admin/hunters/:id | 删除打手 |
| GET | /admin/products | 获取所有商品 |
| POST | /admin/products | 创建商品 |
| PUT | /admin/products/:id | 更新商品 |
| DELETE | /admin/products/:id | 删除商品 |
| GET | /admin/orders | 获取所有订单 |
| POST | /admin/orders | 手动创建订单 |
| PUT | /admin/orders/:id | 更新订单 |
| POST | /admin/upload | 上传图片文件 |
| GET | /admin/banners | 获取所有Banner |
| POST | /admin/banners | 创建Banner |
| PUT | /admin/banners/:id | 更新Banner |
| DELETE | /admin/banners/:id | 删除Banner |
| GET | /admin/config | 获取平台配置 |
| PUT | /admin/config | 更新平台配置 |

### 接口详细设计

#### POST /api/orders - 创建用户订单

请求体:
```json
{
  "phone": "13800138000",
  "age": 20,
  "productId": "60f7b3b3b3b3b3b3b3b3b3b3",
  "hunterId": "60f7b3b3b3b3b3b3b3b3b3b4",
  "remark": "希望声音好听的小姐姐"
}
```

响应:
```json
{
  "code": 200,
  "data": {
    "orderId": "ORD20260601001",
    "phone": "138****8000",
    "product": { "name": "陪玩2小时" },
    "hunter": { "nickname": "蚂蚁-小夜" },
    "status": "pending",
    "createdAt": "2026-06-01T10:00:00Z"
  }
}
```

#### POST /admin/hunters - 创建打手

请求体:
```json
{
  "nickname": "蚂蚁-新星",
  "gender": "male",
  "city": "上海市",
  "title": "航天枪神",
  "description": "百星战神，稳定带飞",
  "game": "三角洲行动",
  "score": 2200,
  "orderCount": 156,
  "isOnline": true,
  "isActive": true
}
```

响应:
```json
{
  "code": 200,
  "data": {
    "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "nickname": "蚂蚁-新星",
    "avatar": "/uploads/avatars/xxx.jpg",
    ...
  }
}
```

#### POST /admin/upload - 上传图片

请求: multipart/form-data, 字段名 file

响应:
```json
{
  "code": 200,
  "data": {
    "url": "/uploads/avatars/1622505600000-abc123.jpg"
  }
}
```

## 数据模型

### 打手表 (Hunter)

```javascript
{
  _id: ObjectId,
  nickname: String,        // 打手昵称，必填
  avatar: String,          // 头像URL
  gender: String,          // male / female，必填
  city: String,            // 城市
  title: String,           // 头衔
  description: String,     // 个人简介
  game: String,            // 游戏名称
  score: Number,           // 段位分
  orderCount: Number,      // 接单量
  isOnline: Boolean,       // 在线状态
  isActive: Boolean,       // 是否上架
  createdAt: Date          // 创建时间
}
```

### 商品表 (Product)

```javascript
{
  _id: ObjectId,
  name: String,            // 商品名称，必填
  price: Number,           // 价格，必填
  originalPrice: Number,   // 原价
  description: String,     // 商品描述
  duration: String,        // 时长，如"2小时"
  category: String,        // 分类
  images: [String],        // 商品图片URL数组
  isActive: Boolean,       // 是否上架
  isActivity: Boolean,     // 是否活动商品
  salesCount: Number,      // 销量
  createdAt: Date          // 创建时间
}
```

### 订单表 (Order)

```javascript
{
  _id: ObjectId,
  orderId: String,         // 订单号，格式: ORD + 日期 + 序号
  phone: String,           // 用户手机号
  age: Number,             // 用户年龄
  productId: ObjectId,     // 关联商品ID
  hunterId: ObjectId,      // 关联打手ID
  product: {               // 冗余存储商品信息
    name: String,
    price: Number
  },
  hunter: {                // 冗余存储打手信息
    nickname: String,
    avatar: String
  },
  status: String,          // pending/confirmed/completed/cancelled
  remark: String,          // 用户备注
  evidence: String,        // 凭证图片URL
  source: String,          // user/admin（来源）
  createdAt: Date          // 创建时间
}
```

### Banner表 (Banner)

```javascript
{
  _id: ObjectId,
  title: String,           // Banner标题
  image: String,           // Banner图片URL
  link: String,            // 跳转链接
  sort: Number,            // 排序值
  isActive: Boolean,       // 是否显示
  createdAt: Date          // 创建时间
}
```

### 配置表 (Config)

```javascript
{
  _id: ObjectId,
  key: String,             // 配置键名
  value: Mixed,            // 配置值
  description: String      // 配置说明
}
```

预设配置项:
- admin_password: 管理员密码（默认: admin123）
- min_age: 最小年龄限制（默认: 18）
- platform_name: 平台名称
- platform_notice: 平台公告

## 错误处理

### 错误响应格式

```json
{
  "code": 400,
  "message": "错误信息",
  "data": null
}
```

### 错误码定义

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（管理员密码错误） |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

### 前端错误处理

1. 网络请求失败: 显示"网络异常，请稍后重试"
2. 接口返回错误: 显示后端返回的message
3. 表单验证失败: 在表单项下方显示红色提示

## 测试策略

### 单元测试

- 后端: 使用 Jest 测试数据模型和业务逻辑
- 前端: 使用 Vitest 测试组件逻辑

### 集成测试

- API接口测试: 使用 Supertest 测试所有接口
- 前后端联调: 手动测试完整业务流程

### 测试用例

1. 用户浏览商品列表
2. 用户筛选打手
3. 用户提交订单（验证年龄限制）
4. 用户查询订单
5. 管理员登录
6. 管理员创建打手（含头像上传）
7. 管理员编辑商品
8. 管理员手动创建订单
9. 管理员管理Banner

## 部署方案

### Docker Compose 部署

```yaml
version: '3'
services:
  mongodb:
    image: mongo:6
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/gaming-companion
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongo_data:
```

### Nginx 配置

```nginx
server {
    listen 80;
    
    # 前端静态资源
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
    
    # API代理
    location /api/ {
        proxy_pass http://backend:3000;
    }
    
    # 管理员API代理
    location /admin/ {
        proxy_pass http://backend:3000;
    }
    
    # 上传文件访问
    location /uploads/ {
        alias /app/uploads/;
    }
}
```

## 参考资料

- Vue 3 文档: https://vuejs.org/
- Element Plus 文档: https://element-plus.org/
- Express.js 文档: https://expressjs.com/
- Mongoose 文档: https://mongoosejs.com/
