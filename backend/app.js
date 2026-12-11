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
bzy_app.use(express.json({ limit: '50mb' }));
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
  CREATE TABLE IF NOT EXISTS bzy_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL DEFAULT 'chat',
    from_name TEXT NOT NULL,
    avatar TEXT DEFAULT '🧑',
    preview TEXT DEFAULT '',
    time_label TEXT DEFAULT '',
    is_read INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
  CREATE TABLE IF NOT EXISTS bzy_admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    nickname TEXT DEFAULT '管理员',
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
    .run('13800000000', 'bzy', '123456');
  console.log('[bzy] 已插入默认用户: bzy / 123456');
}

// 迁移：把旧默认手机号 13800138000 更新为前端演示账号一致的 13800000000
bzy_db.prepare('UPDATE bzy_users SET phone = ? WHERE phone = ?')
  .run('13800000000', '13800138000');

// 初始化消息测试数据
const bzy_msgCount = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_messages').get().c;
if (bzy_msgCount === 0) {
  const bzy_msgInsert = bzy_db.prepare(
    'INSERT INTO bzy_messages (type, from_name, avatar, preview, time_label, is_read) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const bzy_msgs = [
    ['chat', '买家小明', '🧑', '这个 iPad 还在吗？能便宜点吗？', '10:30', 0],
    ['chat', '卖家阿华', '👩', '好的，已经发货了，单号 SF1234567890', '昨天', 1],
    ['chat', '买家小李', '🧔', '收到货了，吉他成色很好，谢谢！', '周三', 1],
    ['sys', '闲鱼通知', '🔔', '你的商品「iPad Air 5」已上架成功', '12-08', 0],
    ['sys', '交易提醒', '💰', '你有一笔退款申请待处理，请及时查看', '12-07', 1],
    ['sys', '活动公告', '📢', '双十二大促开启，发布商品享流量扶持！', '12-05', 1]
  ];
  bzy_msgs.forEach(m => bzy_msgInsert.run(...m));
  console.log('[bzy] 已插入 6 条消息测试数据');
}

// 初始化默认管理员
const bzy_adminCount = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_admins').get().c;
if (bzy_adminCount === 0) {
  bzy_db.prepare('INSERT INTO bzy_admins (username, password, nickname) VALUES (?, ?, ?)')
    .run('admin', 'admin123', '超级管理员');
  console.log('[bzy] 已插入默认管理员: admin / admin123');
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

/**
 * 后台鉴权中间件：校验请求头 x-bzy-admin-token 是否为有效管理员 token
 * token 在管理员登录接口签发，存在内存 Map 中
 */
const bzy_adminSessions = new Map();

function bzy_adminAuth(req, res, next) {
  const token = req.headers['x-bzy-admin-token'];
  if (!token) return bzy_response(res, 401, '未登录或缺少身份标识');
  const session = bzy_adminSessions.get(token);
  if (!session) return bzy_response(res, 401, '身份无效，请重新登录');
  req.bzy_admin = session;
  next();
}

// 管理员登录（必须在鉴权中间件挂载之前定义）
bzy_app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return bzy_response(res, 1, '参数不完整');
  const admin = bzy_db.prepare('SELECT * FROM bzy_admins WHERE username = ?').get(username);
  if (!admin) return bzy_response(res, 1, '管理员账号不存在');
  if (admin.password !== password) return bzy_response(res, 1, '密码错误');
  const token = 'admin_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  bzy_adminSessions.set(token, { username: admin.username, nickname: admin.nickname });
  bzy_response(res, 0, '登录成功', { token: token, nickname: admin.nickname });
});

// 所有 /api/admin/* 接口统一走鉴权（登录接口已在上面单独放行）
bzy_app.use('/api/admin', bzy_adminAuth);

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
  const { title, price, img, description, category, condition } = req.body;
  const desc = description || req.body.desc || '';
  if (!title || !price) return bzy_response(res, 1, '标题和价格必填');
  const r = bzy_db.prepare('INSERT INTO bzy_goods (title, price, img, desc, category) VALUES (?, ?, ?, ?, ?)')
    .run(title, price, img || '', desc, category || '其他');
  bzy_response(res, 0, '新增成功', { id: r.lastInsertRowid });
});

// 7. 后台 - 商品修改
bzy_app.put('/api/admin/goods/update/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, price, img, description, category, condition } = req.body;
  const desc = description || req.body.desc || '';
  bzy_db.prepare('UPDATE bzy_goods SET title=?, price=?, img=?, desc=?, category=? WHERE id=?')
    .run(title, price, img || '', desc, category || '其他', id);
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
  const totalMsgs = bzy_db.prepare('SELECT COUNT(*) as c FROM bzy_messages').get().c;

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
    totalGoods, totalUsers, totalFav, totalMsgs, byCategory, recent7
  });
});

// 10. 消息列表
bzy_app.get('/api/messages/list', (req, res) => {
  const type = req.query.type;
  let where = '';
  const params = [];
  if (type && type !== 'all') { where = 'WHERE type = ?'; params.push(type); }
  const list = bzy_db.prepare(`SELECT * FROM bzy_messages ${where} ORDER BY id DESC`).all(...params);
  const unread = bzy_db.prepare(`SELECT COUNT(*) as c FROM bzy_messages WHERE is_read = 0`).get().c;
  bzy_response(res, 0, 'ok', { total: list.length, unread, list });
});

// 11. 消息标记已读
bzy_app.post('/api/messages/read', (req, res) => {
  const id = parseInt(req.body && req.body.id);
  if (!id) return bzy_response(res, 1, '缺少 id');
  bzy_db.prepare('UPDATE bzy_messages SET is_read = 1 WHERE id = ?').run(id);
  bzy_response(res, 0, 'ok');
});

// 12. 后台 - 删除消息
bzy_app.delete('/api/admin/messages/delete/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!id) return bzy_response(res, 1, '缺少 id');
  bzy_db.prepare('DELETE FROM bzy_messages WHERE id = ?').run(id);
  bzy_response(res, 0, 'ok');
});

// 13. 后台 - 管理员列表
bzy_app.get('/api/admin/admins/list', (req, res) => {
  const list = bzy_db.prepare('SELECT id, username, nickname, created_at FROM bzy_admins ORDER BY id ASC').all();
  bzy_response(res, 0, 'ok', { list: list });
});

// 14. 后台 - 新增管理员
bzy_app.post('/api/admin/admins/add', (req, res) => {
  const { username, password, nickname } = req.body;
  if (!username || !password) return bzy_response(res, 1, '账号和密码必填');
  try {
    const r = bzy_db.prepare('INSERT INTO bzy_admins (username, password, nickname) VALUES (?, ?, ?)')
      .run(username, password, nickname || username);
    bzy_response(res, 0, '新增成功', { id: r.lastInsertRowid });
  } catch (e) {
    bzy_response(res, 1, '该账号已存在');
  }
});

// 15. 后台 - 删除管理员（默认 admin 不可删）
bzy_app.delete('/api/admin/admins/delete/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!id) return bzy_response(res, 1, '缺少 id');
  const row = bzy_db.prepare('SELECT username FROM bzy_admins WHERE id = ?').get(id);
  if (!row) return bzy_response(res, 1, '管理员不存在');
  if (row.username === 'admin') return bzy_response(res, 1, '默认管理员不可删除');
  bzy_db.prepare('DELETE FROM bzy_admins WHERE id = ?').run(id);
  bzy_response(res, 0, '删除成功');
});

/* ========== AI 客服接口 ========== */

/**
 * 健康检查
 */
bzy_app.get('/api/bzy_health', (req, res) => {
  bzy_response(res, 0, 'ok', { bzy_db_connected: true, bzy_port: BZY_PORT });
});

/**
 * AI 客服对话（模拟通义千问）
 * body: { bzy_messages: [{ role, content }], bzy_session_id }
 * 返回: { code: 0, data: { bzy_reply, bzy_session_id } }
 */
bzy_app.post('/api/service-chat', (req, res) => {
  const bzy_messages = req.body && req.body.bzy_messages;
  if (!bzy_messages || !bzy_messages.length) {
    return bzy_response(res, 1, '消息不能为空', null);
  }

  /* 取最后一条用户消息做关键词匹配 */
  const bzy_lastUser = bzy_messages.filter(m => m.role === 'user').pop();
  const msg = (bzy_lastUser && bzy_lastUser.content || '').toLowerCase();

  let reply = '';

  if (msg.includes('发布') || msg.includes('上架')) {
    reply = '发布闲置很简单：点击首页底部黄色「卖闲置」按钮，选择「发闲置」，上传商品照片、填写描述和价格，点击发布即可。建议拍清晰的实拍图，写清楚品牌型号和成色，更容易卖出哦～';
  } else if (msg.includes('退款') || msg.includes('退货')) {
    reply = '如果需要退款：进入「我的」→「我买到的」→ 找到对应订单 → 点击「退款/退货」，选择退款原因并提交。卖家会在 48 小时内处理，超时系统会自动同意。如果有争议可以申请闲鱼小法庭介入。';
  } else if (msg.includes('面交') || msg.includes('见面')) {
    reply = '校园面交注意事项：1. 选择人多的地方（校门口、食堂）；2. 当面验货确认商品没问题再确认收货；3. 尽量走闲鱼平台交易，不要私下转账；4. 注意个人信息安全，不要透露宿舍号。';
  } else if (msg.includes('认证') || msg.includes('账号')) {
    reply = '账号认证路径：「我的」→ 右上角设置 → 账号与安全 → 实名认证。上传身份证正反面，等待审核通过即可。认证后可以提升账号权重，发布的商品更容易被看到。';
  } else if (msg.includes('你好') || msg.includes('hi') || msg.includes('在吗')) {
    reply = '你好呀！我是闲鱼 AI 客服小七 👋 可以帮你处理发布、下单、退款、面交与账号问题，也可以点左下角相机发图给我看看商品。请问有什么可以帮你的？';
  } else if (msg.includes('包邮')) {
    reply = '是否包邮可以在发布商品时设置。包邮的商品更容易被搜到和卖出，但要注意计算好邮费成本。如果是校园面交就不需要邮费啦。';
  } else if (msg.includes('成色') || msg.includes('新旧')) {
    reply = '成色建议如实描述：全新、几乎全新、轻微使用痕迹、明显使用痕迹等。如实描述可以减少纠纷和退货率，也更容易获得买家信任。';
  } else {
    reply = '收到你的问题啦～作为闲鱼 AI 客服，我可以帮你解答发布闲置、下单购买、退款退货、校园面交、账号认证等常见问题。你可以试试问我：「怎么发布闲置？」「如何申请退款？」「校园面交注意什么？」';
  }

  const bzy_session_id = Number(req.body.bzy_session_id) || Date.now() % 100000;

  bzy_response(res, 0, 'ok', {
    bzy_reply: reply,
    bzy_session_id: bzy_session_id
  });
});

/**
 * AI 图片识别（模拟）
 * body: { bzy_image: base64, bzy_question: string }
 * 返回: { code: 0, data: { bzy_reply, bzy_image_description, bzy_session_id } }
 */
bzy_app.post('/api/service-image', (req, res) => {
  const bzy_image = req.body && req.body.bzy_image;
  if (!bzy_image) {
    return bzy_response(res, 1, '图片不能为空', null);
  }

  const bzy_question = (req.body && req.body.bzy_question) || '';
  const bzy_session_id = Number(req.body.bzy_session_id) || Date.now() % 100000;

  const bzy_image_description = '识别到这是一件数码产品，外观成色良好，品牌型号无法精确判断。';
  const bzy_reply = bzy_question
    ? '关于你发的这件商品（' + bzy_question + '）：根据图片分析，外观成色良好。建议拍摄更清晰的细节图，并在发布时标注品牌、型号和成色。预估价格区间在 200-800 元之间。'
    : '我看到了这张图片，外观成色良好。如果有具体问题可以补充一句，我来帮你估价或建议怎么描述。';

  bzy_response(res, 0, 'ok', {
    bzy_reply: bzy_reply,
    bzy_image_description: bzy_image_description,
    bzy_session_id: bzy_session_id
  });
});

// 启动服务
bzy_app.listen(BZY_PORT, () => {
  console.log(`[bzy] 后端服务已启动: http://localhost:${BZY_PORT}`);
  console.log(`[bzy] 前台页面: http://localhost:${BZY_PORT}/index.html`);
  console.log(`[bzy] 后台管理: http://localhost:${BZY_PORT}/admin.html`);
});
