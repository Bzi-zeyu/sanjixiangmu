# 接口文档 · 闲鱼三级项目

> 基础地址：`http://localhost:8503/api`
> 统一响应格式：`{ "code": 0, "msg": "提示", "data": {...} }`，`code=0` 成功，非 0 失败

---

## 1. 商品列表（分页）

- **URL**：`GET /goods/list`
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10 |
| category | string | 否 | 按分类筛选（数码/图书/运动/家居/乐器） |

**请求示例**：
```
GET /api/goods/list?page=1&size=3
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 10,
    "page": 1,
    "size": 3,
    "list": [
      {
        "id": 10,
        "title": "羽毛球拍 尤尼克斯双拍装",
        "price": 260,
        "img": "images/1-10.jpg",
        "desc": "含拍套与三只羽毛球，只打过几次",
        "category": "运动",
        "seller": "bzy",
        "created_at": "2026-12-02 14:30:00"
      }
    ]
  }
}
```

---

## 2. 商品详情

- **URL**：`GET /goods/detail`
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 商品 ID |

**请求示例**：
```
GET /api/goods/detail?id=1
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 1,
    "title": "九成新 iPad Air 5 64G 蓝色",
    "price": 2299,
    "img": "images/1-1.jpg",
    "desc": "2024 年购入，屏幕无划痕，配原装充电器",
    "category": "数码",
    "seller": "bzy",
    "created_at": "2026-12-02 14:30:00"
  }
}
```

---

## 3. 商品搜索

- **URL**：`GET /goods/search`
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| kw | string | 是 | 搜索关键词（匹配标题与描述） |

**请求示例**：
```
GET /api/goods/search?kw=iPad
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 1,
        "title": "九成新 iPad Air 5 64G 蓝色",
        "price": 2299,
        "img": "images/1-1.jpg",
        "desc": "2024 年购入，屏幕无划痕，配原装充电器",
        "category": "数码",
        "seller": "bzy",
        "created_at": "2026-12-02 14:30:00"
      }
    ]
  }
}
```

---

## 4. 用户注册

- **URL**：`POST /user/register`
- **请求体**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| phone | string | 是 | 11 位手机号 |
| nickname | string | 是 | 昵称 |
| password | string | 是 | 密码（前端 MD5 哈希后传入） |

**请求示例**：
```json
POST /api/user/register
{
  "phone": "13912345678",
  "nickname": "测试用户",
  "password": "abc123"
}
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "phone": "13912345678",
    "nickname": "测试用户"
  }
}
```

---

## 5. 用户登录

- **URL**：`POST /user/login`
- **请求体**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| phone | string | 是 | 手机号或昵称 |
| password | string | 是 | 密码（前端 MD5 哈希） |

**请求示例**：
```json
POST /api/user/login
{
  "phone": "bzy",
  "password": "123456"
}
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "bzy_1733130000000",
    "user": {
      "phone": "13800138000",
      "nickname": "bzy"
    }
  }
}
```

---

## 6. 后台 · 商品新增

- **URL**：`POST /admin/goods/add`
- **请求体**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| title | string | 是 | 商品标题 |
| price | number | 是 | 价格 |
| img | string | 否 | 图片路径 |
| desc | string | 否 | 描述 |
| category | string | 否 | 分类 |

**响应示例**：
```json
{
  "code": 0,
  "msg": "新增成功",
  "data": { "id": 11 }
}
```

---

## 7. 后台 · 商品修改

- **URL**：`PUT /admin/goods/update/:id`

**请求示例**：
```
PUT /api/admin/goods/update/1
{
  "title": "九成新 iPad Air 5 128G 蓝色",
  "price": 2599,
  "img": "images/1-1.jpg",
  "desc": "升级 128G 版本",
  "category": "数码"
}
```

**响应示例**：
```json
{ "code": 0, "msg": "修改成功" }
```

---

## 8. 后台 · 商品删除

- **URL**：`DELETE /admin/goods/delete/:id`

**请求示例**：
```
DELETE /api/admin/goods/delete/11
```

**响应示例**：
```json
{ "code": 0, "msg": "删除成功" }
```

---

## 9. 后台 · 仪表盘统计

- **URL**：`GET /admin/stat/overview`

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "totalGoods": 10,
    "totalUsers": 2,
    "totalFav": 0,
    "byCategory": [
      { "category": "数码", "count": 3 },
      { "category": "图书", "count": 2 },
      { "category": "运动", "count": 2 },
      { "category": "家居", "count": 2 },
      { "category": "乐器", "count": 1 }
    ],
    "recent7": [
      { "date": "2026-11-26", "count": 10 }
    ]
  }
}
```

---

## 错误响应

| code | msg | 说明 |
|---|---|---|
| 1 | 参数不完整 | 必填字段缺失 |
| 1 | 手机号格式错误 | 手机号不是 11 位 |
| 1 | 该手机号已注册 | 注册时手机号重复 |
| 1 | 用户不存在 | 登录时账号未找到 |
| 1 | 密码错误 | 密码哈希不匹配 |
| 1 | 商品不存在 | 详情页 id 无效 |

