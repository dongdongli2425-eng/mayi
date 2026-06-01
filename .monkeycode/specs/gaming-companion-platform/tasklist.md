# 需求实施计划

- [ ] 1. 设置项目结构和核心配置
  - 创建前端项目 (Vue 3 + Vite + Element Plus)
  - 创建后端项目 (Express.js + Mongoose)
  - 配置 MongoDB 连接
  - 设置项目目录结构
  - 创建 package.json 和依赖配置

- [ ] 2. 实现后端数据模型
  - [ ] 2.1 创建打手模型 (Hunter)
    - 定义 schema 字段：nickname, avatar, gender, city, title, description, game, score, orderCount, isOnline, isActive
    - 添加时间戳 createdAt

  - [ ] 2.2 创建商品模型 (Product)
    - 定义 schema 字段：name, price, originalPrice, description, duration, category, images, isActive, isActivity, salesCount

  - [ ] 2.3 创建订单模型 (Order)
    - 定义 schema 字段：orderId, phone, age, productId, hunterId, product, hunter, status, remark, evidence, source
    - 实现订单号生成逻辑 (ORD + 日期 + 序号)

  - [ ] 2.4 创建 Banner 模型
    - 定义 schema 字段：title, image, link, sort, isActive

  - [ ] 2.5 创建配置模型 (Config)
    - 定义 schema 字段：key, value, description
    - 预设配置项：admin_password, min_age, platform_name, platform_notice

- [ ] 3. 实现后端 API 路由
  - [ ] 3.1 创建公开接口路由
    - GET /api/products - 获取上架商品列表
    - GET /api/products/:id - 获取商品详情
    - GET /api/hunters - 获取上架打手列表 (isActive=true)
    - GET /api/hunters/:id - 获取打手详情
    - POST /api/orders - 创建用户订单 (验证年龄>=18)
    - GET /api/orders/phone/:phone - 按手机号查询订单
    - GET /api/banners - 获取 Banner 列表
    - GET /api/config - 获取平台配置

  - [ ] 3.2 创建管理员接口路由
    - POST /admin/login - 管理员登录验证
    - CRUD /admin/hunters - 打手管理
    - CRUD /admin/products - 商品管理
    - GET/POST/PUT /admin/orders - 订单管理
    - CRUD /admin/banners - Banner 管理
    - GET/PUT /admin/config - 配置管理
    - POST /admin/upload - 图片上传

  - [ ] 3.3 创建管理员认证中间件
    - 验证请求头中的管理员密码
    - 保护所有 /admin 路由

  - [ ] 3.4 实现文件上传功能
    - 使用 multer 处理文件上传
    - 保存到 /uploads 目录
    - 返回文件访问 URL

- [ ] 4. 实现前端路由和布局
  - [ ] 4.1 配置 Vue Router
    - 设置用户端路由：/, /zone, /hunter, /product/:id, /my
    - 设置管理员路由：/admin, /admin/hunters, /admin/products, /admin/orders, /admin/rules, /admin/banners
    - 添加路由守卫（管理员路由验证）

  - [ ] 4.2 创建主布局组件
    - 用户端底部导航栏
    - 管理端侧边栏导航

- [ ] 5. 实现用户端页面
  - [ ] 5.1 实现店铺页 (Shop.vue)
    - 展示商品列表（图片、名称、价格、销量）
    - 支持分类筛选
    - 点击跳转商品详情

  - [ ] 5.2 实现专区页 (Zone.vue)
    - 展示活动商品列表
    - 显示活动标签和优惠价格

  - [ ] 5.3 实现挑人页 (Hunter.vue)
    - 展示打手列表（头像、昵称、在线状态、城市、头衔、简介、游戏标签、接单量）
    - 支持性别筛选（全部/男神/女神）
    - 支持昵称搜索
    - 立即下单按钮

  - [ ] 5.4 实现商品详情页 (Product.vue)
    - 展示商品图片、名称、价格、描述、时长
    - 下单入口按钮

  - [ ] 5.5 实现我的页 (My.vue)
    - 订单查询功能（输入手机号）
    - 后台管理入口（密码验证）

- [ ] 6. 实现管理员端页面
  - [ ] 6.1 实现管理仪表盘 (Dashboard.vue)
    - 显示系统概览统计

  - [ ] 6.2 实现打手管理页 (HunterManage.vue)
    - 打手列表表格展示
    - 新建打手表单（含头像上传）
    - 编辑打手表单
    - 删除/下架打手功能

  - [ ] 6.3 实现商品管理页 (ProductManage.vue)
    - 商品列表表格展示
    - 新建商品表单（含图片上传）
    - 编辑商品表单
    - 删除商品功能

  - [ ] 6.4 实现订单管理页 (OrderManage.vue)
    - 订单列表表格展示
    - 手动创建订单（选择打手、商品，填写手机号）
    - 修改订单状态
    - 上传凭证图片

  - [ ] 6.5 实现平台规则页 (RuleManage.vue)
    - 配置项列表展示
    - 修改配置功能

  - [ ] 6.6 实现 Banner 管理页 (BannerManage.vue)
    - Banner 列表展示
    - 新建 Banner（含图片上传）
    - 编辑/删除 Banner

- [ ] 7. 实现通用组件
  - [ ] 7.1 创建图片上传组件 (ImageUpload.vue)
    - 支持本地图片选择
    - 图片预览功能
    - 调用上传接口返回 URL

  - [ ] 7.2 创建订单卡片组件 (OrderCard.vue)
    - 展示订单基本信息
    - 支持不同状态样式

  - [ ] 7.3 创建打手卡片组件 (HunterCard.vue)
    - 展示打手信息
    - 立即下单按钮

- [ ] 8. 实现 API 请求封装
  - 创建 axios 实例配置
  - 封装各模块 API 请求函数
  - 添加请求/响应拦截器

- [ ] 9. 集成测试和调试
  - 测试用户端完整流程（浏览、下单、查单）
  - 测试管理员端完整流程（登录、管理打手、商品、订单）
  - 测试图片上传功能
  - 验证数据实时同步

- [ ] 10. 配置部署环境
  - 创建 Dockerfile (frontend, backend)
  - 创建 docker-compose.yml
  - 配置 Nginx 反向代理
  - 测试容器化部署
