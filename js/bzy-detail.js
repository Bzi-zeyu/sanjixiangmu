/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 商品详情页脚本：按 URL 中的 id 渲染商品信息、卖家与推荐，
 * 处理收藏、我想要，并把「聊一聊 / 客服」链接指向 AI 客服页。
 */
(function (bzy_global, bzy_doc) {
  'use strict';

  var bzy_page = bzy_global.BZY_PAGE;
  var bzy_data = bzy_global.BZY_DATA;
  var bzy_auth = bzy_global.BZY_AUTH;
  var bzy_wantKey = 'bzy_wants_v1';

  /**
   * 读取 URL 查询参数
   * @param {string} bzy_name - 参数名
   * @returns {string} 参数值，不存在返回空字符串
   */
  function bzy_query(bzy_name) {
    var bzy_match = new RegExp('[?&]' + bzy_name + '=([^&]*)').exec(bzy_global.location.search);
    return bzy_match ? decodeURIComponent(bzy_match[1]) : '';
  }

  /**
   * 读取「我想要」id 列表
   * @returns {Array<string>} 商品 id 数组
   */
  function bzy_getWants() {
    try {
      var bzy_raw = bzy_global.localStorage.getItem(bzy_wantKey);
      var bzy_list = bzy_raw ? JSON.parse(bzy_raw) : [];
      return Array.isArray(bzy_list) ? bzy_list : [];
    } catch (bzy_err) {
      return [];
    }
  }

  /**
   * 记录一次「我想要」
   * @param {string} bzy_id - 商品 id
   * @returns {void}
   */
  function bzy_addWant(bzy_id) {
    var bzy_list = bzy_getWants();
    if (bzy_list.indexOf(bzy_id) === -1) {
      bzy_list.push(bzy_id);
      try {
        bzy_global.localStorage.setItem(bzy_wantKey, JSON.stringify(bzy_list));
      } catch (bzy_err) {
        /* 隐私模式下忽略写入失败 */
      }
    }
  }

  /**
   * 渲染详情页主体
   * @param {Object} bzy_item - 商品对象
   * @returns {string} 详情 HTML
   */
  function bzy_render(bzy_item) {
    var bzy_esc = bzy_page.escape;
    var bzy_user = bzy_auth.getUser();
    var bzy_seller = bzy_item.seller || {
      name: bzy_user ? bzy_user.nickname : '我',
      avatar: bzy_user ? bzy_auth.avatarText(bzy_user.nickname) : '我',
      credit: '新发布的闲置',
      city: '大连',
      joined: '刚刚',
      sold: 0
    };
    var bzy_desc = Array.isArray(bzy_item.desc) ? bzy_item.desc : [bzy_item.desc || '卖家暂时没有填写更多描述，可直接点「聊一聊」咨询。'];
    var bzy_tags = (bzy_item.tags || []).map(function (bzy_tag) {
      return '<span class="bzy-dt-tag bzy-dt-tag--gray">' + bzy_esc(bzy_tag) + '</span>';
    }).join('');

    var bzy_reco = bzy_data.products.filter(function (bzy_other) {
      return bzy_other.id !== bzy_item.id;
    }).slice(0, 4).map(function (bzy_other) {
      return bzy_page.cardHTML(bzy_other);
    }).join('');

    /* 解析多图：img 字段用 | 分隔 */
    var bzy_imgs = (bzy_item.img || '').split('|').filter(Boolean);
    if (!bzy_imgs.length) bzy_imgs = [bzy_item.img || ''];

    /* 构建轮播图 HTML */
    var bzy_galleryHtml = '';
    if (bzy_imgs.length > 1) {
      /* 多图：轮播 */
      bzy_galleryHtml =
        '<section class="bzy-dt-gallery bzy-dt-gallery--swipe">' +
          (bzy_item.badge ? '<span class="bzy-dt-gallery__badge">' + bzy_esc(bzy_item.badge) + '</span>' : '') +
          '<div class="bzy-swiper" data-bzy-swiper>' +
            bzy_imgs.map(function (src, idx) {
              return '<img class="bzy-swiper__img' + (idx === 0 ? ' bzy-swiper__img--on' : '') + '" src="' + bzy_esc(src) + '" alt="' + bzy_esc(bzy_item.title) + '">';
            }).join('') +
          '</div>' +
          '<span class="bzy-dt-gallery__count" data-bzy-swiper-count>1 / ' + bzy_imgs.length + '</span>' +
          '<div class="bzy-swiper__dots">' +
            bzy_imgs.map(function (_, idx) {
              return '<span class="bzy-swiper__dot' + (idx === 0 ? ' bzy-swiper__dot--on' : '') + '" data-bzy-swiper-dot="' + idx + '"></span>';
            }).join('') +
          '</div>' +
        '</section>';
    } else {
      /* 单图：原样展示 */
      bzy_galleryHtml =
        '<section class="bzy-dt-gallery">' +
          (bzy_item.badge ? '<span class="bzy-dt-gallery__badge">' + bzy_esc(bzy_item.badge) + '</span>' : '') +
          '<img class="bzy-dt-gallery__img" src="' + bzy_esc(bzy_imgs[0]) + '" alt="' + bzy_esc(bzy_item.title) + '">' +
          '<span class="bzy-dt-gallery__count">1 / 1</span>' +
        '</section>';
    }

    return bzy_galleryHtml +
      '<section class="bzy-dt-info">' +
        '<div class="bzy-dt-price">' +
          '<span class="bzy-dt-price__now"><i>¥</i>' + bzy_esc(bzy_item.price) + '</span>' +
          (bzy_item.orig ? '<span class="bzy-dt-price__orig">¥' + bzy_esc(bzy_item.orig) + '</span>' : '') +
          '<span class="bzy-dt-price__want">' + bzy_esc(bzy_item.want || 0) + '人想要</span>' +
        '</div>' +
        '<h2 class="bzy-dt-title">' + bzy_esc(bzy_item.title) + '</h2>' +
        '<div class="bzy-dt-tags">' +
          '<span class="bzy-dt-tag">' + bzy_esc(bzy_item.condition || '9成新') + '</span>' +
          '<span class="bzy-dt-tag">' + bzy_esc(bzy_item.ship || '包邮') + '</span>' +
          bzy_tags +
        '</div>' +
      '</section>' +

      '<div class="bzy-dt-assure">' +
        '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7">' +
          '<path d="M9 1.8 15 4v4.6c0 3.4-2.4 6.2-6 7.6-3.6-1.4-6-4.2-6-7.6V4l6-2.2Z" stroke-linejoin="round"/>' +
          '<path d="m6.4 9 1.8 1.8 3.4-3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        '<b>' + (bzy_item.badge === '验货宝' ? '验货宝 · 平台质检后发货' : '闲鱼担保交易 · 确认收货后打款') + '</b>' +
        '<span>了解保障 ›</span>' +
      '</div>' +

      '<section class="bzy-dt-block">' +
        '<div class="bzy-dt-block__head">' +
          '<span class="bzy-dt-block__title">卖家信息</span>' +
          '<span class="bzy-dt-block__more">' + bzy_esc(bzy_seller.city) + ' · 加入闲鱼 ' + bzy_esc(bzy_seller.joined) + '</span>' +
        '</div>' +
        '<div class="bzy-dt-seller">' +
          '<span class="bzy-dt-seller__avatar">' + bzy_esc(bzy_seller.avatar) + '</span>' +
          '<div class="bzy-dt-seller__info">' +
            '<div class="bzy-dt-seller__name">' + bzy_esc(bzy_seller.name) + '</div>' +
            '<div class="bzy-dt-seller__meta">' + bzy_esc(bzy_seller.credit) + ' · 已售 ' + bzy_esc(bzy_seller.sold) + ' 件</div>' +
          '</div>' +
          '<button class="bzy-dt-seller__btn" type="button" data-bzy-store>进店逛逛</button>' +
        '</div>' +
      '</section>' +

      '<section class="bzy-dt-block bzy-dt-desc">' +
        '<div class="bzy-dt-block__head">' +
          '<span class="bzy-dt-block__title">商品描述</span>' +
          '<span class="bzy-dt-block__more">' + bzy_esc(bzy_item.condition || '9成新') + ' · 实拍</span>' +
        '</div>' +
        bzy_desc.map(function (bzy_par) {
          return '<p>' + bzy_esc(bzy_par) + '</p>';
        }).join('') +
      '</section>' +

      '<section class="bzy-dt-block bzy-dt-reco">' +
        '<div class="bzy-dt-block__head">' +
          '<span class="bzy-dt-block__title">猜你喜欢</span>' +
          '<span class="bzy-dt-block__more">根据浏览推荐</span>' +
        '</div>' +
        '<div class="bzy-dt-reco__grid">' + bzy_reco + '</div>' +
      '</section>';
  }

  /**
   * 绑定详情页交互：收藏、我想要、进店与客服入口
   * @param {Object} bzy_item - 商品对象
   * @returns {void}
   */
  function bzy_bind(bzy_item) {
    var bzy_fav = bzy_page.get('[data-bzy-fav]');
    var bzy_favText = bzy_page.get('[data-bzy-fav-text]');
    var bzy_want = bzy_page.get('[data-bzy-want]');
    var bzy_chat = bzy_page.get('[data-bzy-chat]');
    var bzy_service = bzy_page.get('[data-bzy-service-link]');
    var bzy_store = bzy_page.get('[data-bzy-store]');

    /**
     * 同步收藏按钮的视觉状态
     * @returns {void}
     */
    function bzy_syncFav() {
      var bzy_on = bzy_data.isFavorite(bzy_item.id);
      bzy_fav.classList.toggle('bzy-dt-bar__ico--on', bzy_on);
      bzy_favText.textContent = bzy_on ? '已收藏' : '收藏';
    }

    bzy_syncFav();

    bzy_fav.addEventListener('click', function () {
      var bzy_on = bzy_data.toggleFavorite(bzy_item.id);
      bzy_syncFav();
      bzy_page.toast(bzy_on ? '已加入收藏，可在「我的」查看' : '已取消收藏');
    });

    if (bzy_getWants().indexOf(bzy_item.id) > -1) {
      bzy_want.textContent = '已想要';
    }

    bzy_want.addEventListener('click', function () {
      if (!bzy_auth.isLogin()) {
        bzy_page.toast('登录后才能提交「我想要」');
        setTimeout(function () {
          bzy_auth.goLogin('detail.html?id=' + encodeURIComponent(bzy_item.id));
        }, 700);
        return;
      }
      bzy_addWant(bzy_item.id);
      bzy_want.textContent = '已想要';
      bzy_want.style.opacity = '0.72';
      bzy_page.toast('已提交「我想要」，卖家会尽快联系你');
    });

    var bzy_chatHref = 'service.html?product=' + encodeURIComponent(bzy_item.id);
    bzy_chat.setAttribute('href', bzy_chatHref);
    bzy_service.setAttribute('href', bzy_chatHref);

    if (bzy_store) {
      bzy_store.addEventListener('click', function () {
        bzy_page.toast('进店功能演示中，先看看底部「猜你喜欢」吧');
      });
    }
  }

  /**
   * 页面初始化：优先从后端 API 取商品，失败回退本地 mock
   * @returns {void}
   */
  function bzy_init() {
    var bzy_id = bzy_query('id');
    var bzy_main = bzy_page.get('[data-bzy-detail]');

    /* 优先从后端 API 取数据（后台修改后实时生效） */
    bzy_data.apiDetail(bzy_id).then(function (bzy_item) {
      if (!bzy_item) throw new Error('not found');
      bzy_main.innerHTML = bzy_render(bzy_item);
      bzy_doc.title = bzy_item.title + ' · 闲鱼 | bzy 网页元素设计';
      bzy_bind(bzy_item);
      bzy_bindSwiper();
    }).catch(function () {
      /* API 失败，回退本地 mock */
      var bzy_local = bzy_data.get(bzy_id) || bzy_data.products[0];
      if (!bzy_local) {
        bzy_main.innerHTML = '<div class="bzy-pg-empty"><i>🔍</i>商品不存在或已下架<br><br>' +
          '<a class="bzy-pg-btn bzy-pg-btn--brand" href="index.html">回到首页</a></div>';
        return;
      }
      bzy_main.innerHTML = bzy_render(bzy_local);
      bzy_doc.title = bzy_local.title + ' · 闲鱼 | bzy 网页元素设计';
      bzy_bind(bzy_local);
      bzy_bindSwiper();
    });
  }

  /**
   * 绑定轮播图交互：左右滑动切换 + 圆点指示
   */
  function bzy_bindSwiper() {
    var bzy_swiper = bzy_page.get('[data-bzy-swiper]');
    if (!bzy_swiper) return;

    var bzy_imgs = bzy_swiper.querySelectorAll('.bzy-swiper__img');
    var bzy_dots = bzy_doc.querySelectorAll('[data-bzy-swiper-dot]');
    var bzy_count = bzy_page.get('[data-bzy-swiper-count]');
    var bzy_idx = 0;

    function show(bz) {
      bzy_idx = Math.max(0, Math.min(bz, bzy_imgs.length - 1));
      bzy_imgs.forEach(function (img, i) {
        img.classList.toggle('bzy-swiper__img--on', i === bzy_idx);
      });
      bzy_dots.forEach(function (dot, i) {
        dot.classList.toggle('bzy-swiper__dot--on', i === bzy_idx);
      });
      if (bzy_count) bzy_count.textContent = (bzy_idx + 1) + ' / ' + bzy_imgs.length;
    }

    /* 点击圆点跳转 */
    bzy_dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(parseInt(dot.getAttribute('data-bzy-swiper-dot')));
      });
    });

    /* 左右滑动切换 */
    var bzy_startX = 0;
    bzy_swiper.addEventListener('touchstart', function (e) {
      bzy_startX = e.touches[0].clientX;
    }, { passive: true });
    bzy_swiper.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - bzy_startX;
      if (Math.abs(dx) > 40) show(bzy_idx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    /* 自动轮播（3秒） */
    var bzy_timer = setInterval(function () {
      show(bzy_idx >= bzy_imgs.length - 1 ? 0 : bzy_idx + 1);
    }, 3000);

    /* 页面离开时清除 */
    bzy_doc.addEventListener('visibilitychange', function () {
      if (bzy_doc.hidden) clearInterval(bzy_timer);
    });
  }

  if (bzy_doc.readyState === 'loading') {
    bzy_doc.addEventListener('DOMContentLoaded', bzy_init);
  } else {
    bzy_init();
  }
})(window, document);
