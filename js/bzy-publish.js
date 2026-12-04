/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 发布闲置页脚本：新版表单（首图选择 + 描述 + 价格行展开 + 成色/分类标签）。
 * 发布后写入 localStorage 并跳转到新商品详情页。
 */
(function (bzy_global, bzy_doc) {
  'use strict';

  var bzy_page = bzy_global.BZY_PAGE;
  var bzy_data = bzy_global.BZY_DATA;
  var bzy_auth = bzy_global.BZY_AUTH;

  /**
   * 为成色 / 分类标签组绑定单选交互
   * @param {Element} bzy_group - 标签容器
   * @returns {void}
   */
  function bzy_bindChips(bzy_group) {
    bzy_page.all('[data-bzy-value]', bzy_group).forEach(function (bzy_chip) {
      bzy_chip.addEventListener('click', function () {
        bzy_page.all('[data-bzy-value]', bzy_group).forEach(function (bzy_other) {
          bzy_other.classList.toggle('bzy-pub-chip--on', bzy_other === bzy_chip);
        });
      });
    });
  }

  /**
   * 读取标签组当前选中的值
   * @param {Element} bzy_group - 标签容器
   * @returns {string} 选中的值，未选中返回空字符串
   */
  function bzy_selectedValue(bzy_group) {
    var bzy_on = bzy_group.querySelector('.bzy-pub-chip--on');
    return bzy_on ? bzy_on.getAttribute('data-bzy-value') : '';
  }

  /**
   * 渲染示例图库并处理选中状态
   * @param {Element} bzy_box - 图片容器
   * @returns {{get: Function, picker: Function}}
   */
  function bzy_initImages(bzy_box) {
    var bzy_selected = bzy_data.products[0] ? bzy_data.products[0].img : '';
    var bzy_cells = [];

    bzy_data.products.forEach(function (bzy_item, bzy_index) {
      var bzy_cell = bzy_doc.createElement('div');
      var bzy_img = bzy_doc.createElement('img');

      bzy_cell.className = 'bzy-pub-img' + (bzy_index === 0 ? ' bzy-pub-img--on' : '');
      bzy_img.src = bzy_item.img;
      bzy_img.alt = bzy_item.title;
      bzy_img.loading = 'lazy';
      bzy_cell.appendChild(bzy_img);
      bzy_cell.setAttribute('data-bzy-img', bzy_item.img);

      bzy_cell.addEventListener('click', function () {
        bzy_cells.forEach(function (bzy_other) {
          bzy_other.classList.toggle('bzy-pub-img--on', bzy_other === bzy_cell);
        });
        bzy_selected = bzy_item.img;
      });

      bzy_cells.push(bzy_cell);
      bzy_box.appendChild(bzy_cell);
    });

    return {
      get: function () { return bzy_selected; },
      cells: bzy_cells
    };
  }

  /**
   * 页面初始化：未登录显示提示，已登录渲染表单并绑定发布逻辑
   * @returns {void}
   */
  function bzy_init() {
    var bzy_gate = bzy_page.get('[data-bzy-gate]');
    var bzy_form = bzy_page.get('[data-bzy-publish-form]');

    if (!bzy_auth.isLogin()) {
      bzy_gate.hidden = false;
      bzy_form.hidden = true;
      return;
    }

    bzy_gate.hidden = true;
    bzy_form.hidden = false;

    var bzy_imgBox = bzy_page.get('[data-bzy-imgs]');
    var bzy_images = bzy_initImages(bzy_imgBox);
    var bzy_conditionGroup = bzy_page.get('[data-bzy-condition]');
    var bzy_categoryGroup = bzy_page.get('[data-bzy-category]');
    var bzy_desc = bzy_form.elements.desc;
    var bzy_priceInput = bzy_form.elements.price;
    var bzy_priceText = bzy_page.get('[data-bzy-price-text]');
    var bzy_priceBox = bzy_page.get('[data-bzy-pricebox]');

    bzy_bindChips(bzy_conditionGroup);
    bzy_bindChips(bzy_categoryGroup);

    /* 点击「添加首图」按钮 -> 显示图库 */
    var bzy_pickBtn = bzy_page.get('[data-bzy-pickimg]');
    if (bzy_pickBtn) {
      bzy_pickBtn.addEventListener('click', function () {
        bzy_imgBox.classList.toggle('bzy-pub-imgs--open');
      });
    }

    /* 点击「价格」行 -> 展开价格输入 */
    var bzy_priceRow = bzy_page.get('[data-bzy-row-price]');
    if (bzy_priceRow) {
      bzy_priceRow.addEventListener('click', function () {
        bzy_priceBox.hidden = !bzy_priceBox.hidden;
        if (!bzy_priceBox.hidden) bzy_priceInput.focus();
      });
    }
    bzy_priceInput.addEventListener('input', function () {
      var bzy_v = Number(bzy_priceInput.value);
      bzy_priceText.textContent = '¥' + (bzy_v > 0 ? bzy_v.toFixed(2) : '0.00');
    });

    bzy_form.addEventListener('submit', function (bzy_event) {
      bzy_event.preventDefault();

      var bzy_user = bzy_auth.getUser();
      var bzy_descText = String(bzy_desc.value || '').trim();
      var bzy_price = Number(bzy_priceInput.value);

      if (!bzy_user) {
        bzy_auth.goLogin('publish.html');
        return;
      }
      if (!bzy_descText || bzy_descText.length < 5) {
        bzy_page.toast('再补充几句描述吧（至少 5 个字）');
        return;
      }
      if (!bzy_price || bzy_price <= 0) {
        bzy_page.toast('请填写大于 0 的出手价');
        return;
      }

      /* 标题取描述第一行截断 */
      var bzy_title = bzy_descText.split(/\n+/)[0].slice(0, 20) || '闲置宝贝';

      var bzy_item = bzy_data.addPublished({
        title: bzy_title,
        price: Math.round(bzy_price),
        orig: '',
        condition: bzy_selectedValue(bzy_conditionGroup) || '99新',
        ship: '包邮',
        tagline: '刚刚发布',
        tags: [bzy_selectedValue(bzy_categoryGroup) || '其他闲置'],
        img: bzy_images.get(),
        desc: bzy_descText.split(/\n+/).filter(function (bzy_par) {
          return bzy_par.trim();
        }),
        seller: {
          name: bzy_user.nickname,
          avatar: bzy_auth.avatarText(bzy_user.nickname),
          credit: '新发布的闲置',
          city: '大连',
          joined: '刚刚',
          sold: 0
        }
      });

      bzy_page.toast('发布成功，正在打开商品详情…');
      window.setTimeout(function () {
        bzy_global.location.href = 'detail.html?id=' + encodeURIComponent(bzy_item.id);
      }, 700);
    });
  }

  if (bzy_doc.readyState === 'loading') {
    bzy_doc.addEventListener('DOMContentLoaded', bzy_init);
  } else {
    bzy_init();
  }
})(window, document);
