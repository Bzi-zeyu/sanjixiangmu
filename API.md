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
- **鉴权**：需要请求头 `x-bzy-phone`（后台鉴权中间件统一拦截 `/api/admin/*`）

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "totalGoods": 12,
    "totalUsers": 1,
    "totalFav": 0,
    "totalMsgs": 6,
    "byCategory": [
      { "category": "数码", "count": 3 },
      { "category": "图书", "count": 2 },
      { "category": "运动", "count": 2 },
      { "category": "家居", "count": 2 },
      { "category": "乐器", "count": 1 },
      { "category": "其他", "count": 2 }
    ],
    "recent7": [
      { "date": "2026-12-04", "count": 2 }
    ]
  }
}
```

---

## 10. 消息列表

- **URL**：`GET /messages/list`
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| type | string | 否 | 筛选类型：`all`（全部）/ `chat`（聊天）/ `sys`（系统），默认 all |

**请求示例**：
```
GET /api/messages/list?type=chat
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 6,
    "unread": 2,
    "list": [
      {
        "id": 1,
        "type": "chat",
        "from_name": "买家小明",
        "avatar": "🧑",
        "preview": "这个 iPad 还在吗？能便宜点吗？",
        "time_label": "10:30",
        "is_read": 0,
        "created_at": "2026-12-09 15:02:11"
      }
    ]
  }
}
```

---

## 11. 消息标记已读

- **URL**：`POST /messages/read`
- **请求体**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 消息 ID |

**请求示例**：
```json
POST /api/messages/read
{
  "id": 1
}
```

**响应示例**：
```json
{ "code": 0, "msg": "ok", "data": null }
```

---

## 12. 后台 · 删除消息

- **URL**：`DELETE /admin/messages/delete/:id`
- **鉴权**：需要请求头 `x-bzy-phone`

**请求示例**：
```
DELETE /api/admin/messages/delete/6
```

**响应示例**：
```json
{ "code": 0, "msg": "ok", "data": null }
```

---

## 13. 健康检查

- **URL**：`GET /bzy_health`
- **说明**：用于确认后端服务与数据库连接是否正常，部署和调试时使用

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "bzy_db_connected": true,
    "bzy_port": 8503
  }
}
```

---

## 14. AI 客服对话

- **URL**：`POST /service-chat`
- **请求体**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| bzy_messages | array | 是 | 消息数组，元素为 `{ role: "user"/"assistant", content: "文本" }` |
| bzy_session_id | number | 否 | 会话 ID，首次不传由后端生成 |

**请求示例**：
```json
POST /api/service-chat
{
  "bzy_messages": [
    { "role": "user", "content": "怎么发布闲置？" }
  ],
  "bzy_session_id": 12345
}
```

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "bzy_reply": "发布闲置很简单：点击首页底部黄色「卖闲置」按钮……",
    "bzy_session_id": 12345
  }
}
```

---

## 15. AI 图片识别

- **URL**：`POST /service-image`
- **请求体**：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| bzy_image | string | 是 | 图片 base64 编码 |
| bzy_question | string | 否 | 用户附带的问题（如商品描述） |
| bzy_session_id | number | 否 | 会话 ID |

**响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "bzy_reply": "关于你发的这件商品：根据图片分析，外观成色良好……",
    "bzy_image_description": "识别到这是一件数码产品，外观成色良好。",
    "bzy_session_id": 12345
  }
}
```

---

## 后台鉴权说明

所有 `/api/admin/*` 开头的接口（第 6、7、8、9、12 个）都经过统一的鉴权中间件 `bzy_adminAuth`：

- 前端请求时必须在请求头携带 `x-bzy-phone: 用户手机号`
- 后端校验该手机号在 `bzy_users` 表中真实存在
- 不携带或手机号无效时返回 `code: 401`

---

## 错误响应

| code | msg | 说明 |
|---|---|---|
| 1 | 参数不完整 | 必填字段缺失 |
| 1 | 手机号格式错误 | 手机号不是 11 位 |
| 1 | 该手机号已注册 | 注册时手机号重复 |
| 1 | 用户不存在 | 登录时账号未找到 |
| 1 | 密码错误 | 密码不匹配 |
| 1 | 商品不存在 | 详情页 id 无效 |
| 1 | 缺少 id | 消息已读/删除接口缺少 id 参数 |
| 1 | 消息不能为空 | AI 客服对话未传消息数组 |
| 1 | 图片不能为空 | 图片识别未传 base64 图片 |
| 401 | 未登录或缺少身份标识 | 请求头未携带 x-bzy-phone |
| 401 | 身份无效，请重新登录 | x-bzy-phone 对应用户不存在 |

