/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 闲鱼三级项目共享商品数据：12 件示例商品、用户发布商品与收藏的本地存储。
 * 详情页 / 首页 / 发布页 / 我的页共用本文件，避免各页面重复写死数据。
 */
(function (bzy_global) {
  'use strict';

  /* 示例商品：id 与「images/1-x.jpg」一一对应，便于首页卡片按图片名跳转 */
  var bzy_products = [
    {
      id: '1-1',
      img: 'images/1-1.jpg',
      title: '动物园之星2 国区 Steam 正版',
      price: 175,
      orig: 268,
      want: 11,
      condition: '全新',
      ship: '包邮',
      tagline: '24小时发货',
      tags: ['游戏', 'Steam', '国区'],
      seller: { name: '杂货铺子', avatar: '杂', credit: '回头客好评过百', city: '大连', joined: '3 年', sold: 328 },
      desc: [
        'Steam 国区礼物，全新未激活，付款后 24 小时内自动发货，支持加好友或礼物链接两种方式。',
        '游戏本体包含全部基础内容，不含后续 DLC；国区账号可直接激活，非共享号、非离线版。',
        '虚拟商品一经发出不支持退款，下单前请确认账号区域，有问题随时点底部「聊一聊」问我。'
      ]
    },
    {
      id: '1-5',
      img: 'images/1-5.jpg',
      title: '三角洲行动周年庆 躺赢领券真香',
      price: 88,
      orig: 128,
      want: 6,
      condition: '全新',
      ship: '包邮',
      tagline: '秒发货',
      tags: ['游戏', '账号', '代练'],
      seller: { name: '游戏账号铺', avatar: '游', credit: '已售 300+', city: '沈阳', joined: '5 年', sold: 312 },
      desc: [
        '三角洲行动周年庆活动代做，含登录领券、限时任务与回归礼包，拍下后按顺序安排。',
        '全程不用给账号密码，扫码授权登录，做完立即退出，安全可查。',
        '活动名额有限，高峰期可能需要排队，急单请先聊一聊确认时间。'
      ]
    },
    {
      id: '1-6',
      img: 'images/1-6.jpg',
      title: '华为 Mate60 12+512 雅川青',
      price: 3980,
      orig: 5999,
      want: 23,
      condition: '95新',
      ship: '包邮',
      tagline: '支持验机',
      tags: ['手机', '华为', '验货宝'],
      badge: '验货宝',
      seller: { name: '数码回收站', avatar: '数', credit: '信用极好', city: '大连', joined: '6 年', sold: 1024 },
      desc: [
        '自用华为 Mate60，12GB + 512GB 雅川青，国行全网通，无拆无修，电池健康 92%。',
        '外观 95 新，边框有轻微使用痕迹，屏幕无划痕，功能全部正常，支持验货宝检测。',
        '配件含原装充电器、数据线与原盒，可同城面交验机，外地顺丰包邮。'
      ]
    },
    {
      id: '1-2',
      img: 'images/1-2.jpg',
      title: 'Nike Air Zoom 43码 仅试穿',
      price: 320,
      orig: 899,
      want: 9,
      condition: '99新',
      ship: '包邮',
      tagline: '7天无理由',
      tags: ['运动', '球鞋', '43码'],
      seller: { name: '跑者不歇', avatar: '跑', credit: '好评过百', city: '大连', joined: '2 年', sold: 86 },
      desc: [
        'Nike Air Zoom 跑鞋，43 码，室内试穿一次，鞋底无磨损，鞋盒吊牌齐全。',
        '尺码偏正常，脚宽的同学建议大半码；实拍图就是收到的样子，无滤镜。',
        '支持 7 天无理由退换，退货运费各自承担，非质量问题请保持鞋底干净。'
      ]
    },
    {
      id: '1-7',
      img: 'images/1-7.jpg',
      title: '考研数学 张宇全套 无笔记',
      price: 68,
      orig: 260,
      want: 56,
      condition: '9成新',
      ship: '包邮',
      tagline: '当天发货',
      tags: ['图书', '考研', '数学'],
      seller: { name: '上岸学长', avatar: '研', credit: '回头客好评过百', city: '大连', joined: '4 年', sold: 213 },
      desc: [
        '张宇考研数学全套：基础 30 讲、强化 36 讲、1000 题与真题解析，共 6 本。',
        '书内无笔记、无划线，只有少量翻阅痕迹，答案册完整，适合直接开始刷题。',
        '当天 17 点前拍下当天发货，毕业清仓价，不议价，可自提。'
      ]
    },
    {
      id: '1-8',
      img: 'images/1-8.jpg',
      title: '雅马哈 F310 民谣吉他 41寸',
      price: 450,
      orig: 1080,
      want: 12,
      condition: '95新',
      ship: '包邮',
      tagline: '可同城自提',
      tags: ['乐器', '吉他', '雅马哈'],
      seller: { name: '闲置的琴房', avatar: '琴', credit: '信用极好', city: '大连', joined: '3 年', sold: 47 },
      desc: [
        '雅马哈 F310 民谣吉他，41 寸缺角款，原木色，买来练了半年一直吃灰。',
        '琴颈笔直、品丝无锈，琴身有轻微磕碰（图三可见），不影响音色与手感。',
        '送琴包、背带、变调夹与备用琴弦，同城可自提，外地邮费另算。'
      ]
    },
    {
      id: '1-3',
      img: 'images/1-3.jpg',
      title: '辽宁省营口市群演，观众会议，讲座群',
      price: 99,
      orig: 199,
      want: 1,
      condition: '全新',
      ship: '包邮',
      tagline: '全国三方人员供应',
      tags: ['服务', '群演', '活动'],
      seller: { name: '营口活动执行', avatar: '演', credit: '已服务 200 单', city: '营口', joined: '5 年', sold: 208 },
      desc: [
        '营口本地活动执行团队，长期承接群演、观众、会议充场与讲座听众，按场次结算。',
        '可提供统一服装与现场带队，人数 10 至 300 人均可安排，支持当天临时补人。',
        '价格为基础报名费，具体场次时间与地点请先聊一聊，确认后线下面签。'
      ]
    },
    {
      id: '1-9',
      img: 'images/1-9.jpg',
      title: '炫彩勇敢者行动PC 代打包过 新店开业特',
      price: 26,
      orig: 68,
      want: 4,
      condition: '全新',
      ship: '包邮',
      tagline: '秒回在线',
      tags: ['游戏', '代打', '新店'],
      seller: { name: '星际拓荒者', avatar: '星', credit: '新店开业', city: '线上', joined: '1 年', sold: 18 },
      desc: [
        '炫彩勇敢者行动 PC 端代打，新店开业特价，基础关卡 26 元起，高难关卡单独报价。',
        '纯手动操作，不用脚本，不修改账号数据，打完截图交付。',
        '营业时间 10:00 - 24:00，急单请先聊一聊确认排队情况。'
      ]
    },
    {
      id: '1-10',
      img: 'images/1-10.jpg',
      title: '索尼 WH-1000XM5 银色 带原盒',
      price: 1320,
      orig: 2899,
      want: 73,
      condition: '95新',
      ship: '包邮',
      tagline: '顺丰包邮',
      tags: ['数码', '耳机', '降噪'],
      badge: '验货宝',
      seller: { name: '声音收藏家', avatar: '声', credit: '好评过千', city: '大连', joined: '7 年', sold: 2043 },
      desc: [
        '索尼 WH-1000XM5 头戴降噪耳机，银色，2024 年购入，使用不到 30 次。',
        '耳罩无脱皮、头梁无裂纹，降噪与续航正常，单次充电可用约 28 小时。',
        '含原装收纳盒、音频线与充电线，支持验货宝，顺丰包邮。'
      ]
    },
    {
      id: '1-4',
      img: 'images/1-4.jpg',
      title: 'Switch OLED 白色 含2卡带',
      price: 1480,
      orig: 2599,
      want: 24,
      condition: '95新',
      ship: '包邮',
      tagline: '支持验机',
      tags: ['游戏', '主机', '任天堂'],
      badge: '验货宝',
      seller: { name: '宿舍游戏王', avatar: '玩', credit: '信用极好', city: '大连', joined: '4 年', sold: 96 },
      desc: [
        'Switch OLED 白色主机，日版，屏幕无划痕，摇杆无漂移，已贴钢化膜。',
        '附赠《塞尔达传说》与《马力欧赛车 8》两张卡带，均为正版可正常读取。',
        '含底座、HDMI 线、原装电源与手柄腕带，支持验货宝或同城面交试机。'
      ]
    },
    {
      id: '1-11',
      img: 'images/1-11.jpg',
      title: '西昊人体工学椅 M18 可升降',
      price: 389,
      orig: 899,
      want: 8,
      condition: '9成新',
      ship: '包邮',
      tagline: '同城自提',
      tags: ['家居', '椅子', '办公'],
      seller: { name: '居家办公转', avatar: '宅', credit: '已售 50+', city: '大连', joined: '3 年', sold: 58 },
      desc: [
        '西昊 M18 人体工学椅，黑色网布，气压升降与后仰调节正常，扶手可上下调。',
        '使用一年半，坐垫无塌陷，轮子顺滑，底部有正常使用痕迹。',
        '体积较大仅支持大连同城自提，可帮忙拆成两段装车。'
      ]
    },
    {
      id: '1-12',
      img: 'images/1-12.jpg',
      title: '泡泡玛特 隐藏款 未拆袋 有票',
      price: 199,
      orig: 399,
      want: 37,
      condition: '全新',
      ship: '包邮',
      tagline: '支持验货',
      tags: ['潮玩', '盲盒', '泡泡玛特'],
      seller: { name: '潮玩小仓库', avatar: '藏', credit: '好评过百', city: '大连', joined: '2 年', sold: 174 },
      desc: [
        '泡泡玛特隐藏款盲盒，全新未拆袋，官方小程序抽盒记录与小票齐全。',
        '包装盒四角完好，袋口未拆，可提供开箱视频，支持验货后确认收货。',
        '收藏回血价出，不议价，发货前会再拍一次实物视频确认。'
      ]
    }
  ];

  var bzy_pubKey = 'bzy_published_v1';
  var bzy_favKey = 'bzy_fav_v1';

  /**
   * 从 localStorage 读取 JSON，解析失败时返回默认值
   * @param {string} bzy_key - 存储键名
   * @param {*} bzy_fallback - 解析失败时的默认值
   * @returns {*} 读取结果
   */
  function bzy_read(bzy_key, bzy_fallback) {
    try {
      var bzy_raw = window.localStorage.getItem(bzy_key);
      return bzy_raw ? JSON.parse(bzy_raw) : bzy_fallback;
    } catch (bzy_err) {
      return bzy_fallback;
    }
  }

  /**
   * 将数据序列化后写入 localStorage
   * @param {string} bzy_key - 存储键名
   * @param {*} bzy_value - 需要保存的数据
   * @returns {boolean} 是否保存成功
   */
  function bzy_write(bzy_key, bzy_value) {
    try {
      window.localStorage.setItem(bzy_key, JSON.stringify(bzy_value));
      return true;
    } catch (bzy_err) {
      return false;
    }
  }

  /**
   * 获取用户自己发布的商品列表
   * @returns {Array<Object>} 发布商品数组（最新在前）
   */
  function bzy_getPublished() {
    var bzy_list = bzy_read(bzy_pubKey, []);
    return Array.isArray(bzy_list) ? bzy_list : [];
  }

  /**
   * 新增一条用户发布的商品
   * @param {Object} bzy_item - 商品对象（标题、价格、图片等）
   * @returns {Object} 带 id 与创建时间的完整商品
   */
  function bzy_addPublished(bzy_item) {
    var bzy_list = bzy_getPublished();
    var bzy_now = new Date();
    var bzy_full = Object.assign({}, bzy_item, {
      id: 'u-' + bzy_now.getTime(),
      isUser: true,
      want: 0,
      createdAt: bzy_now.toISOString()
    });
    bzy_list.unshift(bzy_full);
    bzy_write(bzy_pubKey, bzy_list);
    return bzy_full;
  }

  /**
   * 删除用户发布的一条商品
   * @param {string} bzy_id - 商品 id
   * @returns {void}
   */
  function bzy_removePublished(bzy_id) {
    bzy_write(bzy_pubKey, bzy_getPublished().filter(function (bzy_item) {
      return bzy_item.id !== bzy_id;
    }));
  }

  /**
   * 按 id 查找商品（示例商品 + 用户发布商品）
   * @param {string} bzy_id - 商品 id
   * @returns {Object|null} 商品对象，未找到返回 null
   */
  function bzy_get(bzy_id) {
    var bzy_hit = bzy_products.filter(function (bzy_item) {
      return bzy_item.id === bzy_id;
    })[0];
    if (bzy_hit) {
      return bzy_hit;
    }
    return bzy_getPublished().filter(function (bzy_item) {
      return bzy_item.id === bzy_id;
    })[0] || null;
  }

  /**
   * 获取全部商品（用户发布优先展示）
   * @returns {Array<Object>} 商品数组
   */
  function bzy_list() {
    return bzy_getPublished().concat(bzy_products);
  }

  /**
   * 读取收藏的商品 id 列表
   * @returns {Array<string>} 商品 id 数组
   */
  function bzy_getFavorites() {
    var bzy_list = bzy_read(bzy_favKey, []);
    return Array.isArray(bzy_list) ? bzy_list : [];
  }

  /**
   * 切换收藏状态
   * @param {string} bzy_id - 商品 id
   * @returns {boolean} 切换后是否为已收藏
   */
  function bzy_toggleFavorite(bzy_id) {
    var bzy_list = bzy_getFavorites();
    var bzy_index = bzy_list.indexOf(bzy_id);
    if (bzy_index > -1) {
      bzy_list.splice(bzy_index, 1);
    } else {
      bzy_list.push(bzy_id);
    }
    bzy_write(bzy_favKey, bzy_list);
    return bzy_index === -1;
  }

  /**
   * 判断商品是否已被收藏
   * @param {string} bzy_id - 商品 id
   * @returns {boolean} 是否收藏
   */
  function bzy_isFavorite(bzy_id) {
    return bzy_getFavorites().indexOf(bzy_id) > -1;
  }

  /* ========== 后端 API 适配层（路径 A：Node/Express + SQLite） ========== */
  var bzy_apiBase = 'http://localhost:8503/api';

  /**
   * 调用后端接口，失败时返回 null
   * @param {string} bzy_path 接口路径，如 /goods/list
   * @returns {Promise<any>} data 字段，失败返回 null
   */
  function bzy_api(bzy_path) {
    return fetch(bzy_apiBase + bzy_path)
      .then(function (r) { return r.json(); })
      .then(function (j) { return j.code === 0 ? j.data : null; })
      .catch(function () { return null; });
  }

  /**
   * 从后端拉取商品列表（分页），失败回退本地 mock
   * @param {number} bzy_page 页码
   * @param {number} bzy_size 每页条数
   * @returns {Promise<{total:number, list:Array}>}
   */
  function bzy_apiList(bzy_page, bzy_size) {
    return bzy_api('/goods/list?page=' + (bzy_page || 1) + '&size=' + (bzy_size || 12))
      .then(function (d) {
        if (d && d.list) return d;
        /* 回退本地 mock */
        return { total: bzy_products.length, list: bzy_products };
      });
  }

  /**
   * 从后端搜索商品，失败回退本地 filter
   * @param {string} bzy_kw 关键词
   * @returns {Promise<Array>}
   */
  function bzy_apiSearch(bzy_kw) {
    return bzy_api('/goods/search?kw=' + encodeURIComponent(bzy_kw || ''))
      .then(function (d) {
        if (d && d.list) return d.list;
        /* 回退本地 filter */
        var kw = (bzy_kw || '').toLowerCase();
        return bzy_products.filter(function (p) {
          return p.title.toLowerCase().indexOf(kw) > -1;
        });
      });
  }

  /**
   * 从后端拉取商品详情，失败回退本地 mock
   * @param {string|number} bzy_id 商品 id
   * @returns {Promise<Object|null>}
   */
  function bzy_apiDetail(bzy_id) {
    return bzy_api('/goods/detail?id=' + encodeURIComponent(bzy_id))
      .then(function (d) {
        if (d && d.id) return d;
        return bzy_get(String(bzy_id)); /* 本地 mock */
      });
  }

  bzy_global.BZY_DATA = {
    products: bzy_products,
    list: bzy_list,
    get: bzy_get,
    getPublished: bzy_getPublished,
    addPublished: bzy_addPublished,
    removePublished: bzy_removePublished,
    getFavorites: bzy_getFavorites,
    toggleFavorite: bzy_toggleFavorite,
    isFavorite: bzy_isFavorite,
    apiList: bzy_apiList,
    apiSearch: bzy_apiSearch,
    apiDetail: bzy_apiDetail
  };
  /* 小写别名，兼容 bzy-app.js / bzy-detail.js */
  function bzy_escHtml(bzy_str) {
    return String(bzy_str == null ? '' : bzy_str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  bzy_global.bzy_data = bzy_global.BZY_DATA;
  bzy_global.bzy_data.products = bzy_products;
  bzy_global.bzy_data.escape = bzy_escHtml;
})(window);
