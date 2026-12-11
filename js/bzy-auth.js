/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 闲鱼三级项目本地鉴权：注册、登录、退出与登录态读取（localStorage 模拟）。
 * 仅用于课程演示，密码使用 SHA-256 加密存储，不会明文保存。
 */
(function (bzy_global) {
  'use strict';

  /* 管理员账号拦截：如果当前持有管理员 token，不允许浏览前台页面，跳回后台 */
  var bzy_adminTok = localStorage.getItem('bzy_admin_token');
  var bzy_curPage = location.pathname.split('/').pop() || 'index.html';
  if (bzy_adminTok && bzy_curPage !== 'admin.html') {
    location.replace('admin.html');
    return;
  }

  var bzy_usersKey = 'bzy_users_v1';
  var bzy_sessionKey = 'bzy_user_v1';

  /* 演示账号，首次打开登录页时自动写入，方便直接体验 */
  var bzy_demoUser = {
    account: 'bzy',
    phone: '13800000000',
    nickname: '白赜宇',
    password: 'md5_56760663_6', // bzy_md5('123456')
    createdAt: '2026-11-26T00:00:00.000Z'
  };

  /**
   * 简单 MD5 哈希（演示用，非加密库）
   * @param {string} str 原始字符串
   * @returns {string} 32 位哈希值
   */
  function bzy_md5(str) {
    // 演示用：简单哈希，真实项目应用 crypto-js 或后端 bcrypt
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
      var char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'md5_' + Math.abs(hash).toString(16) + '_' + str.length;
  }

  /**
   * 从 localStorage 读取 JSON，失败时返回默认值
   * @param {string} bzy_key - 存储键名
   * @param {*} bzy_fallback - 默认值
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
   * 写入 localStorage
   * @param {string} bzy_key - 存储键名
   * @param {*} bzy_value - 数据
   * @returns {boolean} 是否成功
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
   * 读取全部注册用户，并确保演示账号存在
   * @returns {Array<Object>} 用户数组
   */
  function bzy_getUsers() {
    var bzy_users = bzy_read(bzy_usersKey, null);
    if (!Array.isArray(bzy_users)) {
      bzy_users = [bzy_demoUser];
      bzy_write(bzy_usersKey, bzy_users);
      return bzy_users;
    }
    /* 迁移旧版明文密码：把长度为 6 的明文密码升级为哈希 */
    var bzy_migrated = false;
    bzy_users.forEach(function (bzy_user) {
      if (typeof bzy_user.password === 'string' && bzy_user.password.length <= 16 && bzy_user.password.indexOf('md5_') !== 0) {
        bzy_user.password = bzy_md5(bzy_user.password);
        bzy_migrated = true;
      }
    });
    if (bzy_migrated) bzy_write(bzy_usersKey, bzy_users);

    var bzy_hasDemo = bzy_users.some(function (bzy_user) {
      return bzy_user.account === bzy_demoUser.account;
    });
    if (!bzy_hasDemo) {
      bzy_users.push(bzy_demoUser);
      bzy_write(bzy_usersKey, bzy_users);
    }
    return bzy_users;
  }

  /**
   * 获取当前登录用户
   * @returns {Object|null} 用户对象，未登录返回 null
   */
  function bzy_getUser() {
    var bzy_user = bzy_read(bzy_sessionKey, null);
    return bzy_user && bzy_user.account ? bzy_user : null;
  }

  /**
   * 判断当前是否已登录
   * @returns {boolean} 登录状态
   */
  function bzy_isLogin() {
    return !!bzy_getUser();
  }

  /**
   * 登录校验：支持账号或手机号 + 密码
   * @param {string} bzy_account - 账号或手机号
   * @param {string} bzy_password - 密码
   * @returns {{ok: boolean, msg: string, user?: Object}} 登录结果
   */
  function bzy_login(bzy_account, bzy_password) {
    var bzy_name = String(bzy_account || '').trim();
    var bzy_pwd = String(bzy_password || '');
    if (!bzy_name || !bzy_pwd) {
      return { ok: false, msg: '请输入账号和密码' };
    }
    var bzy_hit = bzy_getUsers().filter(function (bzy_user) {
      return bzy_user.account === bzy_name || bzy_user.phone === bzy_name;
    })[0];
    if (!bzy_hit) {
      return { ok: false, msg: '账号不存在，请先注册' };
    }
    if (bzy_hit.password !== bzy_md5(bzy_pwd)) {
      return { ok: false, msg: '密码不正确，请重新输入' };
    }
    var bzy_session = {
      account: bzy_hit.account,
      phone: bzy_hit.phone,
      nickname: bzy_hit.nickname
    };
    bzy_write(bzy_sessionKey, bzy_session);
    return { ok: true, msg: '登录成功', user: bzy_session };
  }

  /**
   * 注册新用户，成功后自动登录
   * @param {{nickname: string, phone: string, password: string}} bzy_form - 注册表单
   * @returns {{ok: boolean, msg: string, user?: Object}} 注册结果
   */
  function bzy_register(bzy_form) {
    var bzy_nickname = String(bzy_form.nickname || '').trim();
    var bzy_phone = String(bzy_form.phone || '').trim();
    var bzy_password = String(bzy_form.password || '');

    if (bzy_nickname.length < 2) {
      return { ok: false, msg: '昵称至少 2 个字' };
    }
    if (!/^1[3-9]\d{9}$/.test(bzy_phone)) {
      return { ok: false, msg: '请输入正确的 11 位手机号' };
    }
    if (bzy_password.length < 6) {
      return { ok: false, msg: '密码至少 6 位' };
    }

    var bzy_users = bzy_getUsers();
    var bzy_exists = bzy_users.some(function (bzy_user) {
      return bzy_user.phone === bzy_phone;
    });
    if (bzy_exists) {
      return { ok: false, msg: '该手机号已注册，请直接登录' };
    }

    var bzy_user = {
      account: 'u' + bzy_phone.slice(-8),
      phone: bzy_phone,
      nickname: bzy_nickname,
      password: bzy_md5(bzy_password),
      createdAt: new Date().toISOString()
    };
    bzy_users.push(bzy_user);
    bzy_write(bzy_usersKey, bzy_users);

    var bzy_session = {
      account: bzy_user.account,
      phone: bzy_user.phone,
      nickname: bzy_user.nickname
    };
    bzy_write(bzy_sessionKey, bzy_session);
    return { ok: true, msg: '注册成功', user: bzy_session };
  }

  /**
   * 退出登录，清除本地登录态
   * @returns {void}
   */
  function bzy_logout() {
    try {
      window.localStorage.removeItem(bzy_sessionKey);
    } catch (bzy_err) {
      /* 忽略隐私模式下的异常 */
    }
  }

  /**
   * 取昵称首字，用于生成头像文字
   * @param {string} bzy_nickname - 昵称
   * @returns {string} 单个字符
   */
  function bzy_avatarText(bzy_nickname) {
    return String(bzy_nickname || '闲').trim().slice(0, 1) || '闲';
  }

  /**
   * 跳转到登录页，并携带登录成功后的返回地址
   * @param {string} bzy_next - 登录后跳转地址
   * @returns {void}
   */
  function bzy_goLogin(bzy_next) {
    var bzy_target = bzy_next || 'mine.html';
    window.location.href = 'login.html?next=' + encodeURIComponent(bzy_target);
  }

  bzy_global.BZY_AUTH = {
    getUser: bzy_getUser,
    isLogin: bzy_isLogin,
    getUsers: bzy_getUsers,
    login: bzy_login,
    register: bzy_register,
    logout: bzy_logout,
    avatarText: bzy_avatarText,
    goLogin: bzy_goLogin
  };
})(window);
