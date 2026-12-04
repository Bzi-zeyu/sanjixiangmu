/**
 * 闲鱼三级项目后端服务
 * 作者: 白赜宇 | 学号: 24002120503
 * 使用 Node.js + Express + SQLite 实现 RESTful API
 */
'use strict';

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const bzy_app = express();
const BZY_PORT = 8503;

// 中间件
bzy_app.use(cors());
bzy_app.use(express.json());
bzy_app.use(express.static(path.join(__dirname, '..')));

// 初始化数据库
const bzy_dbPath = path.join(__dirname, 'bzy_data.sqlite');
const bzy_db = new Database(bzy_dbPath);
bzy_db.pragma('journal_mode = WAL');

// 建表
bzy_db.exec(`
  CREATE TABLE IF NOT EXISTS bzy_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    nickname TEXT NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
  CREATE TABLE IF NOT EXISTS bzy_goods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    img TEXT DEFAULT '',
    desc TEXT DEFAULT '',
    category TEXT DEFAULT '其他',
    seller TEXT DEFAULT 'bzy',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
  CREATE TABLE IF NOT EXISTS bzy_favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_phone TEXT NOT NULL,
    goods_id INTEGER NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

// 初始化测试数据
const bzy_goodsCount = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_goods').get().c;
if (bzy_goodsCount === 0) {
  const bzy_insert = bzy_db.prepare('INSERT INTO bzy_goods (title, price, img, desc, category) VALUES (?, ?, ?, ?, ?)');
  const bzy_sample = [
    ['九成新 iPad Air 5 64G 蓝色', 2299, 'images/1-1.jpg', '2024 年购入，屏幕无划痕，配原装充电器', '数码'],
    ['考研数学全套教材 + 真题册', 45, 'images/1-2.jpg', '张宇基础三十讲、李永乐复习全书及近十年真题', '图书'],
    ['美利达山地自行车 27 速', 850, 'images/1-3.jpg', '骑行约一年，车架无磕碰，刹车变速已保养', '运动'],
    ['宿舍折叠书桌 可升降', 120, 'images/1-4.jpg', '实木桌面 80×50cm，可折叠收纳', '家居'],
    ['索尼 A6400 微单套机', 4200, 'images/1-5.jpg', '快门数约 8000，含 16-50mm 套头', '数码'],
    ['雅马哈民谣吉他 F310', 380, 'images/1-6.jpg', '大一社团购入，使用较少，附琴包', '乐器'],
    ['冬季加厚棉被 1.5 米床', 80, 'images/1-7.jpg', '去年冬天购入，已清洗晾晒', '家居'],
    ['四六级真题 + 单词书一套', 35, 'images/1-8.jpg', '含近五年真题与高频词汇手册', '图书'],
    ['罗技 MX Keys 无线键盘', 520, 'images/1-9.jpg', '键帽无磨损，蓝牙与优联双模', '数码'],
    ['羽毛球拍 尤尼克斯双拍装', 260, 'images/1-10.jpg', '含拍套与三只羽毛球，只打过几次', '运动']
  ];
  bzy_sample.forEach(g => bzy_insert.run(...g));
  console.log('[bzy] 已插入 10 条测试商品数据');
}

// 初始化默认用户
const bzy_userCount = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_users').get().c;
if (bzy_userCount === 0) {
  bzy_db.prepare('INSERT INTO bzy_users (phone, nickname, password) VALUES (?, ?, ?)')
    .run('13800138000', 'bzy', '123456');
  console.log('[bzy] 已插入默认用户: bzy / 123456');
}

// ========== API 接口 ==========

/**
 * 统一响应格式
 * @param {object} res Express 响应对象
 * @param {number} code 状态码，0=成功
 * @param {string} msg 提示信息
 * @param {any} data 返回数据
 */
function bzy_response(res, code, msg, data) {
  res.json({ code: code, msg: msg, data: data || null });
}

// 1. 商品列表（分页）
bzy_app.get('/api/goods/list', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const offset = (page - 1) * size;
  const category = req.query.category;

  let where = '';
  const params = [];
  if (category) { where = 'WHERE category = ?'; params.push(category); }

  const total = bzy_db.prepare(`SELECT COUNT(*) as c FROM bzy_goods ${where}`).get(...params).c;
  const list = bzy_db.prepare(`SELECT * FROM bzy_goods ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);

  bzy_response(res, 0, 'ok', { total, page, size, list });
});

// 2. 商品详情
bzy_app.get('/api/goods/detail', (req, res) => {
  const id = parseInt(req.query.id);
  if (!id) return bzy_response(res, 1, '缺少 id 参数');
  const item = bzy_db.prepare('SELECT * FROM bzy_goods WHERE id = ?').get(id);
  if (!item) return bzy_response(res, 1, '商品不存在');
  bzy_response(res, 0, 'ok', item);
});

// 3. 商品搜索
bzy_app.get('/api/goods/search', (req, res) => {
  const kw = (req.query.kw || '').trim();
  if (!kw) return bzy_response(res, 1, '缺少关键词');
  const list = bzy_db.prepare(`SELECT * FROM bzy_goods WHERE title LIKE ? OR desc LIKE ? ORDER BY id DESC`)
    .all(`%${kw}%`, `%${kw}%`);
  bzy_response(res, 0, 'ok', { total: list.length, list });
});

// 4. 用户注册
bzy_app.post('/api/user/register', (req, res) => {
  const { phone, nickname, password } = req.body;
  if (!phone || !nickname || !password) return bzy_response(res, 1, '参数不完整');
  if (!/^1[3-9]\d{9}$/.test(phone)) return bzy_response(res, 1, '手机号格式错误');

  try {
    bzy_db.prepare('INSERT INTO bzy_users (phone, nickname, password) VALUES (?, ?, ?)')
      .run(phone, nickname, password);
    bzy_response(res, 0, '注册成功', { phone, nickname });
  } catch (e) {
    bzy_response(res, 1, '该手机号已注册');
  }
});

// 5. 用户登录
bzy_app.post('/api/user/login', (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return bzy_response(res, 1, '参数不完整');
  const user = bzy_db.prepare('SELECT * FROM bzy_users WHERE phone = ? OR nickname = ?')
    .get(phone, phone);
  if (!user) return bzy_response(res, 1, '用户不存在');
  if (user.password !== password) return bzy_response(res, 1, '密码错误');
  bzy_response(res, 0, '登录成功', {
    token: 'bzy_' + Date.now(),
    user: { phone: user.phone, nickname: user.nickname }
  });
});

// 6. 后台 - 商品新增
bzy_app.post('/api/admin/goods/add', (req, res) => {
  const { title, price, img, desc, category } = req.body;
  if (!title || !price) return bzy_response(res, 1, '标题和价格必填');
  const r = bzy_db.prepare('INSERT INTO bzy_goods (title, price, img, desc, category) VALUES (?, ?, ?, ?, ?)')
    .run(title, price, img || '', desc || '', category || '其他');
  bzy_response(res, 0, '新增成功', { id: r.lastInsertRowid });
});

// 7. 后台 - 商品修改
bzy_app.put('/api/admin/goods/update/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, price, img, desc, category } = req.body;
  bzy_db.prepare('UPDATE bzy_goods SET title=?, price=?, img=?, desc=?, category=? WHERE id=?')
    .run(title, price, img || '', desc || '', category || '其他', id);
  bzy_response(res, 0, '修改成功');
});

// 8. 后台 - 商品删除
bzy_app.delete('/api/admin/goods/delete/:id', (req, res) => {
  const id = parseInt(req.params.id);
  bzy_db.prepare('DELETE FROM bzy_goods WHERE id = ?').run(id);
  bzy_response(res, 0, '删除成功');
});

// 9. 后台 - 统计数据（仪表盘）
bzy_app.get('/api/admin/stat/overview', (req, res) => {
  const totalGoods = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_goods').get().c;
  const totalUsers = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_users').get().c;
  const totalFav = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_favorites').get().c;

  // 按分类统计
  const byCategory = bzy_db.prepare(`SELECT category, COUNT(*) as count FROM bzy_goods GROUP BY category`).all();

  // 近 7 天新增
  const recent7 = bzy_db.prepare(`
    SELECT date(created_at) as date, COUNT(*) as count 
    FROM bzy_goods 
    WHERE created_at >= datetime('now', '-7 days')
    GROUP BY date(created_at)
    ORDER BY date
  `).all();

  bzy_response(res, 0, 'ok', {
    totalGoods, totalUsers, totalFav, byCategory, recent7
  });
});

// 启动服务
bzy_app.listen(BZY_PORT, () => {
  console.log(`[bzy] 后端服务已启动: http://localhost:${BZY_PORT}`);
  console.log(`[bzy] 前台页面: http://localhost:${BZY_PORT}/index.html`);
  console.log(`[bzy] 后台管理: http://localhost:${BZY_PORT}/admin.html`);
});
