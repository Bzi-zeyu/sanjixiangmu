# 闲鱼三级项目 · 白赜宇

> 高级网页设计 I · 三级项目实验  
> 作者：白赜宇 | 学号：24002120503 | 时间：2026-12-02

## 项目概况

移动端「闲鱼」App 复刻 + 后台管理系统，按前后端分离架构实现。前台还原闲鱼真实交互（首页瀑布流、商品详情、发布闲置、AI 客服），后台提供商品/用户/收藏三大实体的 CRUD 与数据仪表盘。

## 技术架构

| 层 | 技术 | 说明 |
|---|---|---|
| 前端 | HTML5 / CSS3 / 原生 JavaScript（ES6+） | 无任何框架、无 CDN，纯手写 |
| 后端 | Node.js 18 + Express 4 | RESTful API，端口 8503 |
| 数据库 | SQLite 3（better-sqlite3） | 单文件 `backend/bzy_data.sqlite` |
| 鉴权 | localStorage 模拟 token | 密码 MD5 哈希存储 |
| LLM | 阿里通义千问 qwen-plus | service.html AI 客服对话 + 图片识别 |

## 目录结构

```
项目/
├── index.html          # 首页（闲鱼瀑布流还原）
├── detail.html         # 商品详情页
├── login.html          # 登录页
├── register.html       # 注册页
├── mine.html           # 我的（个人中心）
├── publish.html        # 发布闲置表单
├── sell.html           # 卖闲置入口选择页
├── service.html        # AI 客服（LLM 调用）
├── admin.html          # 后台管理（仪表盘+CRUD）
├── baiyuzheyu.css      # 全站合并样式
├── images/             # 本地图片素材
├── js/                 # 全部前端脚本
│   ├── bzy-data.js      # 数据层（本地 mock + 后端 API 适配）
│   ├── bzy-auth.js      # 登录注册鉴权
│   ├── bzy-pages.js     # 通用工具（toast、卡片模板）
│   ├── bzy-app.js       # 首页交互
│   ├── bzy-detail.js    # 详情页
│   ├── bzy-login.js     # 登录注册页
│   ├── bzy-mine.js      # 我的页
│   ├── bzy-publish.js   # 发布页
│   └── bzy-service.js    # AI 客服
├── backend/
│   ├── app.js          # Express 服务入口
│   ├── package.json
│   └── bzy_data.sqlite # SQLite 数据库文件
└── agents.md           # 项目规则（命名约定、注释规范）
```

## 本地运行步骤

### 1. 启动后端（端口 8503）

```bash
cd backend
npm install        # 首次运行，安装 express / cors / better-sqlite3
node app.js
```

启动成功输出：
```
[bzy] 后端服务已启动: http://localhost:8503
[bzy] 前台页面: http://localhost:8503/index.html
[bzy] 后台管理: http://localhost:8503/admin.html
```

首次启动会自动建表并插入 10 条商品测试数据 + 1 个演示用户。

### 2. 访问页面

| 页面 | 地址 |
|---|---|
| 前台首页 | http://localhost:8503/index.html |
| 商品详情 | http://localhost:8503/detail.html?id=1-1 |
| 登录 | http://localhost:8503/login.html |
| 注册 | http://localhost:8503/register.html |
| 后台管理 | http://localhost:8503/admin.html |

### 3. 演示账号

- 账号：`bzy`
- 密码：`123456`

## 核心功能清单

### 前台（9 个页面）

1. **首页** — 分类导航、轮播推荐、双列瀑布流商品卡片、搜索框
2. **详情页** — URL 传参取 id、商品大图、卖家信息、「我想要」收藏
3. **登录页** — 账号密码校验、localStorage 保持登录态
4. **注册页** — 昵称/手机号/密码/确认密码校验
5. **我的** — 个人信息、我发布的、我收藏的、退出登录
6. **发布页** — 首图上传、描述、价格、发货方式、所在位置
7. **卖闲置入口** — 选择「发闲置 / 一键转卖 / 闲鱼回收」
8. **AI 客服** — 接入通义千问，支持文字对话与图片识别
9. **后台管理** — 仪表盘统计 + 商品/用户/收藏 CRUD

### JavaScript 效果（≥6 个）

1. 本地存储（登录态、收藏、我想要）
2. 表单校验（登录、注册、发布）
3. 搜索过滤（首页搜索框关键词过滤）
4. tab 选项卡（登录/注册切换、分类切换）
5. 滚动监听（底部导航吸顶、返回顶部）
6. 轮播图（首页分类横向滚动）

### 动画（≥3 处）

1. transition（卡片 hover 缩放、按钮按压缩放）
2. animation（@keyframes 弹跳、淡入）
3. canvas（AI 客服图片压缩处理）

### LLM 调用

service.html 调用通义千问 `/api/service-chat` 接口：
- 文字对话：用户输入问题，AI 返回回答
- 图片识别：上传图片，AI 描述内容

## 接口清单

详见 [API.md](./API.md)

## 数据库文档

详见 [DB.md](./DB.md)

