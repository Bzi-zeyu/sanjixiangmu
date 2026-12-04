/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录 / 注册页脚本：切换登录与注册表单，校验用户输入并写入本地登录态，
 * 登录成功后回到 next 参数指定的页面。
 */
(function (bzy_global, bzy_doc) {
  'use strict';

  var bzy_page = bzy_global.BZY_PAGE;
  var bzy_auth = bzy_global.BZY_AUTH;

  /**
   * 读取 URL 查询参数
   * @param {string} bzy_name - 参数名
   * @returns {string} 参数值
   */
  function bzy_query(bzy_name) {
    var bzy_match = new RegExp('[?&]' + bzy_name + '=([^&]*)').exec(bzy_global.location.search);
    return bzy_match ? decodeURIComponent(bzy_match[1]) : '';
  }

  /**
   * 校验登录后的返回地址，只允许本项目内的 html 相对路径
   * @param {string} bzy_raw - 原始 next 参数
   * @returns {string} 安全的跳转地址
   */
  function bzy_safeNext(bzy_raw) {
    if (bzy_raw && /^[A-Za-z0-9_-]+\.html(\?[^#]*)?$/.test(bzy_raw)) {
      return bzy_raw;
    }
    return 'mine.html';
  }

  /**
   * 在指定表单中显示错误提示
   * @param {HTMLFormElement} bzy_form - 表单元素
   * @param {string} bzy_message - 提示文字
   * @returns {void}
   */
  function bzy_showError(bzy_form, bzy_message) {
    var bzy_box = bzy_form.querySelector('[data-bzy-error]');
    if (bzy_box) {
      bzy_box.textContent = bzy_message || '';
    }
  }

  /**
   * 登录成功后跳转
   * @param {string} bzy_target - 跳转地址
   * @returns {void}
   */
  function bzy_redirect(bzy_target) {
    window.setTimeout(function () {
      bzy_global.location.href = bzy_target;
    }, 520);
  }

  /**
   * 切换登录 / 注册面板
   * @param {string} bzy_name - 面板名 login 或 register
   * @returns {void}
   */
  function bzy_switchTab(bzy_name) {
    bzy_page.all('[data-bzy-tab]').forEach(function (bzy_tab) {
      bzy_tab.classList.toggle('bzy-lg-tab--on', bzy_tab.getAttribute('data-bzy-tab') === bzy_name);
    });
    bzy_page.all('[data-bzy-panel]').forEach(function (bzy_panel) {
      bzy_panel.hidden = bzy_panel.getAttribute('data-bzy-panel') !== bzy_name;
    });
  }

  /**
   * 页面初始化
   * @returns {void}
   */
  function bzy_init() {
    var bzy_next = bzy_safeNext(bzy_query('next'));
    var bzy_agree = bzy_page.get('[data-bzy-agree]');
    var bzy_loginForm = bzy_page.get('[data-bzy-panel="login"]') || bzy_page.get('.bzy-xy-form');
    var bzy_regForm = bzy_page.get('[data-bzy-panel="register"]');

    bzy_page.all('[data-bzy-tab]').forEach(function (bzy_tab) {
      bzy_tab.addEventListener('click', function () {
        bzy_switchTab(bzy_tab.getAttribute('data-bzy-tab'));
      });
    });

    if (bzy_loginForm) {
      bzy_loginForm.addEventListener('submit', function (bzy_event) {
        bzy_event.preventDefault();
        bzy_showError(bzy_loginForm, '');

        if (bzy_agree && !bzy_agree.checked) {
          bzy_showError(bzy_loginForm, '请先勾选并同意用户协议');
          return;
        }

        var bzy_account = (bzy_loginForm.elements.account || bzy_loginForm.elements[0]).value;
        var bzy_password = (bzy_loginForm.elements.password || bzy_loginForm.elements[1]).value;
        var bzy_result = bzy_auth.login(bzy_account, bzy_password);

        if (!bzy_result.ok) {
          bzy_showError(bzy_loginForm, bzy_result.msg);
          return;
        }

        bzy_page.toast('登录成功，欢迎回来 ' + bzy_result.user.nickname);
        bzy_redirect(bzy_next);
      });
    }

    if (bzy_regForm) {
      bzy_regForm.addEventListener('submit', function (bzy_event) {
        bzy_event.preventDefault();
        bzy_showError(bzy_regForm, '');

        if (bzy_agree && !bzy_agree.checked) {
          bzy_showError(bzy_regForm, '请先勾选并同意用户协议');
          return;
        }

        if (bzy_regForm.elements.password.value !== bzy_regForm.elements.confirm.value) {
          bzy_showError(bzy_regForm, '两次输入的密码不一致');
          return;
        }

        var bzy_result = bzy_auth.register({
          nickname: bzy_regForm.elements.nickname.value,
          phone: bzy_regForm.elements.phone.value,
          password: bzy_regForm.elements.password.value
        });

        if (!bzy_result.ok) {
          bzy_showError(bzy_regForm, bzy_result.msg);
          return;
        }

        bzy_page.toast('注册成功，已自动登录');
        bzy_redirect(bzy_next);
      });
    }

    bzy_page.all('[data-bzy-other]').forEach(function (bzy_item) {
      bzy_item.addEventListener('click', function () {
        bzy_page.toast(bzy_item.getAttribute('data-bzy-other') + '登录为演示占位，请使用账号密码登录');
      });
    });
  }

  if (bzy_doc.readyState === 'loading') {
    bzy_doc.addEventListener('DOMContentLoaded', bzy_init);
  } else {
    bzy_init();
  }
})(window, document);
