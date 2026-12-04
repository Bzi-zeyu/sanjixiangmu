# 数据库文档 · 闲鱼三级项目

> 数据库：SQLite 3  
> 数据库文件：`backend/bzy_data.sqlite`  
> 字符集：UTF-8

---

## 建表 SQL

### 1. 用户表 `bzy_users`

```sql
CREATE TABLE IF NOT EXISTS bzy_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT UNIQUE NOT NULL,
  nickname TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
);
```

### 2. 商品表 `bzy_goods`

```sql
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
```

### 3. 收藏表 `bzy_favorites`

```sql
CREATE TABLE IF NOT EXISTS bzy_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_phone TEXT NOT NULL,
  goods_id INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
);
```

---

## 测试数据

### 用户表

```sql
INSERT INTO bzy_users (phone, nickname, password) VALUES
('13800138000', 'bzy', '123456');
```

### 商品表（10 条）

```sql
INSERT INTO bzy_goods (title, price, img, desc, category) VALUES
('九成新 iPad Air 5 64G 蓝色', 2299, 'images/1-1.jpg', '2024 年购入，屏幕无划痕，配原装充电器', '数码'),
('考研数学全套教材 + 真题册', 45, 'images/1-2.jpg', '张宇基础三十讲、李永乐复习全书及近十年真题', '图书'),
('美利达山地自行车 27 速', 850, 'images/1-3.jpg', '骑行约一年，车架无磕碰，刹车变速已保养', '运动'),
('宿舍折叠书桌 可升降', 120, 'images/1-4.jpg', '实木桌面 80×50cm，可折叠收纳', '家居'),
('索尼 A6400 微单套机', 4200, 'images/1-5.jpg', '快门数约 8000，含 16-50mm 套头', '数码'),
('雅马哈民谣吉他 F310', 380, 'images/1-6.jpg', '大一社团购入，使用较少，附琴包', '乐器'),
('冬季加厚棉被 1.5 米床', 80, 'images/1-7.jpg', '去年冬天购入，已清洗晾晒', '家居'),
('四六级真题 + 单词书一套', 35, 'images/1-8.jpg', '含近五年真题与高频词汇手册', '图书'),
('罗技 MX Keys 无线键盘', 520, 'images/1-9.jpg', '键帽无磨损，蓝牙与优联双模', '数码'),
('羽毛球拍 尤尼克斯双拍装', 260, 'images/1-10.jpg', '含拍套与三只羽毛球，只打过几次', '运动');
```

### 收藏表（示例）

```sql
INSERT INTO bzy_favorites (user_phone, goods_id) VALUES
('13800138000', 1);
```

---

## 表关系说明

```
bzy_users (1) ──── (N) bzy_favorites ──── (1) bzy_goods
     │                                          │
     └──────────── seller ──────────────────────┘
```

- 一个用户可以收藏多个商品（`bzy_favorites` 中间表）
- 一个商品可以被多个用户收藏
- `bzy_goods.seller` 字段记录发布者昵称（默认 `bzy`）

---

## 重建数据库步骤

1. 删除旧的 `backend/bzy_data.sqlite` 文件
2. 启动后端：`cd backend && node app.js`
3. 服务启动时会自动执行建表 SQL 并插入测试数据
4. 默认演示账号：`bzy` / `123456`
