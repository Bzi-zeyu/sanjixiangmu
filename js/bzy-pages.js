/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 闲鱼三级项目子页面公共脚本：状态栏时钟、冒泡提示、登录态头像填充、
 * HTML 转义与小商品卡片模板，详情 / 登录 / 客服 / 发布 / 我的页共用。
 */
(function (bzy_global, bzy_doc) {
  'use strict';

  var bzy_toastTimer = null;

  /**
   * 获取单个元素
   * @param {string} bzy_selector - CSS 选择器
   * @param {Element} bzy_scope - 查找范围，默认 document
   * @returns {Element|null} 命中的元素
   */
  function bzy_get(bzy_selector, bzy_scope) {
    return (bzy_scope || bzy_doc).querySelector(bzy_selector);
  }

  /**
   * 获取元素列表并转为数组
   * @param {string} bzy_selector - CSS 选择器
   * @param {Element} bzy_scope - 查找范围，默认 document
   * @returns {Array<Element>} 元素数组
   */
  function bzy_all(bzy_selector, bzy_scope) {
    return Array.prototype.slice.call((bzy_scope || bzy_doc).querySelectorAll(bzy_selector));
  }

  /**
   * 转义 HTML 特殊字符，避免用户输入破坏页面结构
   * @param {string} bzy_text - 原始文本
   * @returns {string} 转义后的文本
   */
  function bzy_escape(bzy_text) {
    return String(bzy_text == null ? '' : bzy_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 显示冒泡提示
   * @param {string} bzy_message - 提示文字
   * @returns {void}
   */
  function bzy_toast(bzy_message) {
    var bzy_box = bzy_get('[data-bzy-toastbox]');
    if (!bzy_box || !bzy_message) {
      return;
    }
    bzy_box.textContent = bzy_message;
    bzy_box.classList.add('bzy-toast--show');
    if (bzy_toastTimer) {
      clearTimeout(bzy_toastTimer);
    }
    bzy_toastTimer = setTimeout(function () {
      bzy_box.classList.remove('bzy-toast--show');
    }, 1900);
  }

  /**
   * 更新状态栏时间为当前时间
   * @returns {void}
   */
  function bzy_updateClock() {
    var bzy_clock = bzy_get('[data-bzy-clock]');
    if (!bzy_clock) {
      return;
    }
    var bzy_now = new Date();
    var bzy_hour = bzy_now.getHours();
    var bzy_minute = bzy_now.getMinutes();
    bzy_clock.textContent = (bzy_hour < 10 ? '0' : '') + bzy_hour + ':' +
      (bzy_minute < 10 ? '0' : '') + bzy_minute;
  }

  /**
   * 根据登录态填充页面头像与昵称占位
   * @returns {void}
   */
  function bzy_fillUser() {
    var bzy_user = bzy_global.BZY_AUTH ? bzy_global.BZY_AUTH.getUser() : null;
    bzy_all('[data-bzy-avatar]').forEach(function (bzy_node) {
      bzy_node.textContent = bzy_user ? bzy_global.BZY_AUTH.avatarText(bzy_user.nickname) : '闲';
    });
  }

  /**
   * 生成小商品卡片 HTML，用于详情页推荐位与我的收藏
   * @param {Object} bzy_item - 商品对象
   * @returns {string} 卡片 HTML 字符串
   */
  function bzy_cardHTML(bzy_item) {
    if (!bzy_item) {
      return '';
    }
    return '<a class="bzy-pg-mini" href="detail.html?id=' + encodeURIComponent(bzy_item.id) + '">' +
      '<span class="bzy-pg-mini__media"><img src="' + bzy_escape(bzy_item.img) + '" alt="' +
      bzy_escape(bzy_item.title) + '" loading="lazy"></span>' +
      '<span class="bzy-pg-mini__body">' +
      '<span class="bzy-pg-mini__title">' + bzy_escape(bzy_item.title) + '</span>' +
      '<span class="bzy-pg-mini__price"><i>¥</i>' + bzy_escape(bzy_item.price) +
      '<em>' + bzy_escape(bzy_item.want || 0) + '人想要</em></span>' +
      '</span></a>';
  }

  bzy_updateClock();
  setInterval(bzy_updateClock, 30000);
  bzy_fillUser();

  /* 统一处理带 data-bzy-toast 的元素点击提示 */
  bzy_doc.addEventListener('click', function (bzy_event) {
    var bzy_target = bzy_event.target.closest ? bzy_event.target.closest('[data-bzy-toast]') : null;
    if (bzy_target) {
      bzy_toast(bzy_target.getAttribute('data-bzy-toast'));
    }
  });

  bzy_global.BZY_PAGE = {
    get: bzy_get,
    all: bzy_all,
    escape: bzy_escape,
    toast: bzy_toast,
    cardHTML: bzy_cardHTML,
    fillUser: bzy_fillUser
  };
})(window, document);
