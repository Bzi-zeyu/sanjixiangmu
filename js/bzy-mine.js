/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 「我的」页脚本：根据登录态渲染头像昵称、发布与收藏列表，
 * 支持删除自己的发布、统计数字滚动定位与退出登录。
 */
(function (bzy_global, bzy_doc) {
  'use strict';

  var bzy_page = bzy_global.BZY_PAGE;
  var bzy_data = bzy_global.BZY_DATA;
  var bzy_auth = bzy_global.BZY_AUTH;
  var bzy_wantKey = 'bzy_wants_v1';

  /**
   * 读取「我想要」数量
   * @returns {number} 想要数量
   */
  function bzy_wantCount() {
    try {
      var bzy_list = JSON.parse(bzy_global.localStorage.getItem(bzy_wantKey) || '[]');
      return Array.isArray(bzy_list) ? bzy_list.length : 0;
    } catch (bzy_err) {
      return 0;
    }
  }

  /**
   * 渲染顶部登录态（昵称 + 未登录提示条）
   * @returns {void}
   */
  function bzy_renderUser() {
    var bzy_user = bzy_auth.getUser();
    var bzy_name = bzy_page.get('[data-bzy-me-name]');
    var bzy_uid = bzy_page.get('[data-bzy-me-uid]');
    var bzy_guest = bzy_page.get('[data-bzy-mine-guest]');
    var bzy_logout = bzy_page.get('[data-bzy-logout]');

    if (bzy_user) {
      bzy_name.textContent = bzy_user.nickname + ' ›';
      bzy_uid.textContent = '闲鱼号：' + bzy_user.account;
      bzy_guest.hidden = true;
      bzy_logout.hidden = false;
    } else {
      bzy_name.textContent = '未登录 ›';
      bzy_uid.textContent = '登录后查看发布与收藏';
      bzy_guest.hidden = false;
      bzy_logout.hidden = true;
    }
  }

  /**
   * 渲染统计数字（收藏、想要）
   * @returns {void}
   */
  function bzy_renderStats() {
    var bzy_user = bzy_auth.getUser();
    var bzy_favCount = bzy_user ? bzy_data.getFavorites().length : 0;

    var bzy_favEl = bzy_page.get('[data-bzy-stat="fav"]');
    if (bzy_favEl) bzy_favEl.textContent = bzy_favCount;

    var bzy_wantEl = bzy_page.get('[data-bzy-stat="want"]');
    if (bzy_wantEl) bzy_wantEl.textContent = bzy_wantCount();
  }

  /**
   * 渲染「我发布的」列表
   * @returns {void}
   */
  function bzy_renderPublished() {
    var bzy_box = bzy_page.get('[data-bzy-pubs]');
    var bzy_user = bzy_auth.getUser();
    var bzy_list = bzy_user ? bzy_data.getPublished() : [];

    if (!bzy_user) {
      bzy_box.innerHTML = '<div class="bzy-pg-empty"><i>🔐</i>登录后查看自己发布的闲置</div>';
      return;
    }
    if (!bzy_list.length) {
      bzy_box.innerHTML = '<div class="bzy-pg-empty"><i>📮</i>还没有发布过闲置</div>';
      return;
    }

    bzy_box.innerHTML = bzy_list.map(function (bzy_item) {
      return '<div class="bzy-me-item">' +
        '<img class="bzy-me-item__img" src="' + bzy_page.escape(bzy_item.img) + '" alt="' + bzy_page.escape(bzy_item.title) + '">' +
        '<div class="bzy-me-item__info">' +
          '<a class="bzy-me-item__title" href="detail.html?id=' + encodeURIComponent(bzy_item.id) + '">' +
            bzy_page.escape(bzy_item.title) + '</a>' +
          '<div class="bzy-me-item__row">' +
            '<span class="bzy-me-item__price"><i>¥</i>' + bzy_page.escape(bzy_item.price) + '</span>' +
            '<span class="bzy-me-item__status">在售</span>' +
            '<button class="bzy-me-item__del" type="button" data-bzy-del="' + bzy_page.escape(bzy_item.id) + '">删除</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    bzy_page.all('[data-bzy-del]', bzy_box).forEach(function (bzy_btn) {
      bzy_btn.addEventListener('click', function () {
        var bzy_id = bzy_btn.getAttribute('data-bzy-del');
        if (!window.confirm('确定要删除这条发布吗？')) {
          return;
        }
        bzy_data.removePublished(bzy_id);
        bzy_renderPublished();
        bzy_renderStats();
        bzy_page.toast('已删除这条发布');
      });
    });
  }

  /**
   * 渲染「我的收藏」列表
   * @returns {void}
   */
  function bzy_renderFavorites() {
    var bzy_box = bzy_page.get('[data-bzy-favs]');
    var bzy_user = bzy_auth.getUser();
    var bzy_list = bzy_user ? bzy_data.getFavorites().map(function (bzy_id) {
      return bzy_data.get(bzy_id);
    }).filter(Boolean) : [];

    if (!bzy_user) {
      bzy_box.innerHTML = '<div class="bzy-pg-empty"><i>🔐</i>登录后查看收藏的宝贝</div>';
      return;
    }
    if (!bzy_list.length) {
      bzy_box.innerHTML = '<div class="bzy-pg-empty"><i>💛</i>还没有收藏的宝贝</div>';
      return;
    }

    bzy_box.className = 'bzy-me-favs';
    bzy_box.innerHTML = bzy_list.map(function (bzy_item) {
      return bzy_page.cardHTML(bzy_item);
    }).join('');
  }

  /**
   * 绑定统计格滚动定位与退出登录
   * @returns {void}
   */
  function bzy_bindActions() {
    var bzy_cards = {
      pub: bzy_page.get('[data-bzy-card-pub]'),
      fav: bzy_page.get('[data-bzy-card-fav]')
    };

    bzy_page.all('[data-bzy-scrollto]').forEach(function (bzy_stat) {
      bzy_stat.addEventListener('click', function () {
        var bzy_key = bzy_stat.getAttribute('data-bzy-scrollto');
        if (bzy_key === 'want') {
          bzy_page.toast('「我买到的」记录在商品详情页');
          return;
        }
        if (bzy_cards[bzy_key]) {
          bzy_cards[bzy_key].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    var bzy_logout = bzy_page.get('[data-bzy-logout]');
    if (bzy_logout) {
      bzy_logout.addEventListener('click', function () {
        if (!window.confirm('确定退出当前账号吗？')) {
          return;
        }
        bzy_auth.logout();
        bzy_page.toast('已退出登录');
        window.setTimeout(function () {
          bzy_global.location.reload();
        }, 600);
      });
    }
  }

  /**
   * 页面初始化
   * @returns {void}
   */
  function bzy_init() {
    bzy_renderUser();
    bzy_renderStats();
    bzy_renderPublished();
    bzy_renderFavorites();
    bzy_bindActions();
  }

  if (bzy_doc.readyState === 'loading') {
    bzy_doc.addEventListener('DOMContentLoaded', bzy_init);
  } else {
    bzy_init();
  }
})(window, document);
