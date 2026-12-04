/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 闲鱼首页交互脚本：状态栏时钟、搜索词轮播、顶部/频道切换、金刚区分页圆点、
 * 回到顶部、TabBar、冒泡提示与卡片点击。所有交互钩子统一使用 data-bzy-* 属性。
 */
(function () {
  'use strict';

  var bzy_toastTimer = null;
  var bzy_clockTimer = null;
  var bzy_swiperTimer = null;

  /**
   * 获取单个元素
   * @param {string} bzy_selector CSS 选择器
   * @param {Element} bzy_scope 查找范围，默认 document
   * @returns {Element|null}
   */
  function bzy_get(bzy_selector, bzy_scope) {
    return (bzy_scope || document).querySelector(bzy_selector);
  }

  /**
   * 获取元素列表并转为数组
   * @param {string} bzy_selector CSS 选择器
   * @param {Element} bzy_scope 查找范围，默认 document
   * @returns {Array<Element>}
   */
  function bzy_all(bzy_selector, bzy_scope) {
    return Array.prototype.slice.call((bzy_scope || document).querySelectorAll(bzy_selector));
  }

  /**
   * 显示冒泡提示
   * @param {string} bzy_message 提示文字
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
    }, 1800);
  }

  /**
   * 在一组元素中切换选中态
   * @param {Array<Element>} bzy_items 元素列表
   * @param {Element} bzy_target 当前点击元素
   * @param {string} bzy_class 选中态类名
   * @returns {void}
   */
  function bzy_switchActive(bzy_items, bzy_target, bzy_class) {
    bzy_items.forEach(function (bzy_item) {
      bzy_item.classList.toggle(bzy_class, bzy_item === bzy_target);
    });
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
    bzy_clock.textContent = (bzy_hour < 10 ? '0' : '') + bzy_hour + ':' + (bzy_minute < 10 ? '0' : '') + bzy_minute;
  }

  /**
   * 启动搜索框关键词轮播
   * @returns {void}
   */
  function bzy_startSwiper() {
    var bzy_items = bzy_all('.bzy-searchbar__item');
    if (bzy_items.length < 2) {
      return;
    }

    var bzy_current = 0;
    bzy_swiperTimer = setInterval(function () {
      var bzy_next = (bzy_current + 1) % bzy_items.length;
      var bzy_out = bzy_items[bzy_current];

      bzy_out.classList.remove('bzy-searchbar__item--on');
      bzy_out.classList.add('bzy-searchbar__item--out');
      bzy_items[bzy_next].classList.add('bzy-searchbar__item--on');

      setTimeout(function () {
        bzy_out.classList.remove('bzy-searchbar__item--out');
      }, 520);

      bzy_current = bzy_next;
    }, 2600);
  }

  /**
   * 绑定顶部导航与频道筛选的切换
   * @returns {void}
   */
  function bzy_bindTabs() {
    var bzy_navItems = bzy_all('.bzy-nav__item');
    bzy_navItems.forEach(function (bzy_item) {
      bzy_item.addEventListener('click', function () {
        bzy_switchActive(bzy_navItems, bzy_item, 'bzy-nav__item--on');
        bzy_toast(bzy_item.textContent.replace(/补贴中/g, '').trim() + ' —— bzy');
      });
    });

    var bzy_channelItems = bzy_all('.bzy-channel__item');
    bzy_channelItems.forEach(function (bzy_item) {
      bzy_item.addEventListener('click', function () {
        bzy_switchActive(bzy_channelItems, bzy_item, 'bzy-channel__item--on');
        var bzy_tabName = bzy_item.textContent.trim();
        /* 「推荐」频道：重置为全部商品 */
        if (bzy_tabName === '推荐') {
          bzy_loadGoodsFromAPI(null);
          bzy_toast('显示全部商品');
        } else {
          bzy_toast('切换到「' + bzy_tabName + '」—— bzy');
        }
      });
    });
  }

  /**
   * 金刚区左右滑动时同步分页圆点，点击圆点可跳转对应分页
   * @returns {void}
   */
  function bzy_bindCateDots() {
    var bzy_track = bzy_get('[data-bzy-cate]');
    var bzy_dots = bzy_all('[data-bzy-cate-dots] .bzy-cate__dot');
    if (!bzy_track || !bzy_dots.length) {
      return;
    }

    bzy_track.addEventListener('scroll', function () {
      var bzy_index = Math.round(bzy_track.scrollLeft / Math.max(bzy_track.clientWidth, 1));
      bzy_dots.forEach(function (bzy_dot, bzy_i) {
        bzy_dot.classList.toggle('bzy-cate__dot--on', bzy_i === bzy_index);
      });
    }, { passive: true });

    bzy_dots.forEach(function (bzy_dot, bzy_index) {
      bzy_dot.addEventListener('click', function () {
        bzy_track.scrollTo({ left: bzy_index * bzy_track.clientWidth, behavior: 'smooth' });
      });
    });

    bzy_all('.bzy-cate__cell').forEach(function (bzy_cell) {
      bzy_cell.addEventListener('click', function () {
        var bzy_name = bzy_cell.getAttribute('data-bzy-cate-name') || bzy_cell.textContent.trim();
        /* 映射金刚区名称到数据库分类 */
        var bzy_map = {
          '手机数码': '数码',
          '图书教材': '图书',
          '乐器': '乐器',
          '运动': '运动',
          '家居': '家居'
        };
        var bzy_cat = bzy_map[bzy_name] || bzy_name;
        bzy_loadGoodsFromAPI(bzy_cat);
        bzy_toast('筛选分类「' + bzy_name + '」—— bzy');
      });
    });
  }

  /**
   * 绑定回到顶部按钮：兼容手机内容区滚动与桌面整页滚动
   * @returns {void}
   */
  function bzy_bindToTop() {
    var bzy_button = bzy_get('[data-bzy-totop]');
    var bzy_scroller = bzy_get('[data-bzy-scroll]');

    /**
     * 根据滚动距离显示或隐藏按钮
     * @returns {void}
     */
    function bzy_toggleButton() {
      var bzy_scrolled = Math.max(
        window.pageYOffset || 0,
        bzy_scroller ? bzy_scroller.scrollTop : 0
      );
      if (bzy_button) {
        bzy_button.classList.toggle('bzy-totop--show', bzy_scrolled > 260);
      }
    }

    window.addEventListener('scroll', bzy_toggleButton, { passive: true });
    if (bzy_scroller) {
      bzy_scroller.addEventListener('scroll', bzy_toggleButton, { passive: true });
    }

    if (bzy_button) {
      bzy_button.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (bzy_scroller) {
          bzy_scroller.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    bzy_toggleButton();
  }

  /**
   * 统一处理带 data-bzy-toast 的元素点击提示
   * @returns {void}
   */
  function bzy_bindToastTargets() {
    document.addEventListener('click', function (bzy_event) {
      var bzy_target = bzy_event.target.closest('[data-bzy-toast]');
      if (bzy_target) {
        bzy_toast(bzy_target.getAttribute('data-bzy-toast'));
      }
    });
  }

  /**
   * 点击商品卡片跳转到详情页，商品 id 取自图片文件名（如 1-6.jpg → 1-6）
   * @returns {void}
   */
  function bzy_bindCards() {
    bzy_all('.bzy-card').forEach(function (bzy_card) {
      bzy_card.addEventListener('click', function () {
        /* 优先用 data-bzy-id 属性（与数据库 id 对应） */
        var bzy_id = bzy_card.getAttribute('data-bzy-id');
        if (bzy_id) {
          window.location.href = 'detail.html?id=' + encodeURIComponent(bzy_id);
          return;
        }
        /* 回退：从图片文件名提取数字 id（如 1-6.jpg → 6） */
        var bzy_img = bzy_get('.bzy-card__img', bzy_card);
        var bzy_src = bzy_img ? bzy_img.getAttribute('src') || '' : '';
        var bzy_match = /1-(\d+)\.jpg/.exec(bzy_src);
        if (bzy_match) {
          window.location.href = 'detail.html?id=' + encodeURIComponent(bzy_match[1]);
          return;
        }
        var bzy_title = bzy_get('.bzy-card__title', bzy_card);
        bzy_toast((bzy_title ? bzy_title.textContent.trim() : '商品详情') + ' —— bzy');
      });
    });
  }

  /**
   * 搜索过滤：输入关键词实时筛选商品卡片
   * @returns {void}
   */
  function bzy_bindSearch() {
    var bzy_input = document.getElementById('bzy_search_input');
    if (!bzy_input) return;
    bzy_input.addEventListener('input', function () {
      var kw = bzy_input.value.trim().toLowerCase();
      bzy_all('.bzy-card').forEach(function (card) {
        var titleEl = card.querySelector('.bzy-card__title');
        var title = titleEl ? titleEl.textContent.toLowerCase() : '';
        card.style.display = (!kw || title.indexOf(kw) > -1) ? '' : 'none';
      });
    });
  }

  /**
   * 滚动监听：滚动超过 200px 时显示回到顶部按钮
   * @returns {void}
   */
  function bzy_bindScroll() {
    var bzy_top = document.querySelector('[data-bzy-totop]');
    if (!bzy_top) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 200) {
        bzy_top.style.opacity = '1';
        bzy_top.style.pointerEvents = 'auto';
      } else {
        bzy_top.style.opacity = '0';
        bzy_top.style.pointerEvents = 'none';
      }
    }, { passive: true });
  }

  /**
   * 从后端 API 加载商品并渲染到首页双列瀑布流
   * @param {string} bzy_category 可选分类筛选
   * @returns {void}
   */
  function bzy_loadGoodsFromAPI(bzy_category) {
    var bzy_feed = document.querySelector('[data-bzy-feed]');
    if (!bzy_feed) return;

    bzy_data.apiList(1, 20).then(function (bzy_result) {
      /* 前端按分类筛选（数据量小，10 条） */
      var bzy_list = bzy_result && bzy_result.list;
      if (bzy_category && bzy_list) {
        bzy_list = bzy_list.filter(function (g) { return g.category === bzy_category; });
      }
      if (!bzy_list || !bzy_list.length) throw new Error('empty');

      /* 拆成左右两列 */
      var bzy_left = '';
      var bzy_right = '';
      bzy_list.forEach(function (bzy_goods, bzy_idx) {
        var bzy_imgs = (bzy_goods.img || '').split('|').filter(Boolean);
        var bzy_img = bzy_imgs[0] || '';
        var bzy_card =
          '<article class="bzy-card" data-bzy-id="' + bzy_goods.id + '">' +
            '<div class="bzy-card__media" style="--bzy-ratio: 1 / 1.05">' +
              '<img class="bzy-card__img" src="' + bzy_img + '" alt="' + bzy_data.escape(bzy_goods.title) + '">' +
            '</div>' +
            '<div class="bzy-card__body">' +
              '<p class="bzy-card__title"><span class="bzy-card__ship">包邮</span>' + bzy_data.escape(bzy_goods.title) + '</p>' +
              '<div class="bzy-card__price-row">' +
                '<span class="bzy-card__price">' + bzy_goods.price + '</span>' +
              '</div>' +
              '<p class="bzy-card__tagline">' + bzy_data.escape(bzy_goods.category || '闲置') + '</p>' +
            '</div>' +
          '</article>';

        if (bzy_idx % 2 === 0) {
          bzy_left += bzy_card;
        } else {
          bzy_right += bzy_card;
        }
      });

      bzy_feed.innerHTML =
        '<div class="bzy-feed__col">' + bzy_left + '</div>' +
        '<div class="bzy-feed__col">' + bzy_right + '</div>';

      /* 渲染完成后绑定卡片点击 */
      bzy_bindCards();
    }).catch(function () {
      /* API 失败时显示空提示 */
      bzy_feed.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">商品加载中...</p>';
    });
  }

  bzy_updateClock();
  bzy_clockTimer = setInterval(bzy_updateClock, 30000);
  bzy_startSwiper();
  bzy_bindTabs();
  bzy_bindCateDots();
  bzy_bindToTop();
  bzy_bindToastTargets();
  bzy_bindCards();
  bzy_loadGoodsFromAPI();
  bzy_bindSearch();
  bzy_bindScroll();

  window.addEventListener('beforeunload', function () {
    if (bzy_clockTimer) {
      clearInterval(bzy_clockTimer);
    }
    if (bzy_swiperTimer) {
      clearInterval(bzy_swiperTimer);
    }
  });
})();
