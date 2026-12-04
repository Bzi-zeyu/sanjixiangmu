/**
 * 姓名：白赜宇 | 学号：24002120503 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 在线客服脚本：接入本地 8503 后端 /api/service-chat，维护会话 id 与上下文，
 * 支持商品详情页带 ?product= 进入时自动注入商品信息，并在断网时给出重试入口。
 */
(function (bzy_global, bzy_doc) {
  'use strict';

  var bzy_page = bzy_global.BZY_PAGE;
  var bzy_data = bzy_global.BZY_DATA;
  var bzy_auth = bzy_global.BZY_AUTH;

  /* 后端地址：课程演示默认本机 8503，可在控制台修改 window.BZY_AI_BASE 后刷新 */
  var bzy_apiBase = bzy_global.BZY_AI_BASE || 'http://localhost:8503';
  var bzy_sessionKey = 'bzy_service_session_v1';
  var bzy_welcomeBase = '你好呀，我是闲鱼 AI 客服小七 👋\n可以帮你处理发布、下单、退款、面交与账号问题，也可以点左下角相机发图给我看看商品。';

  var bzy_chat = null;
  var bzy_input = null;
  var bzy_sendBtn = null;
  var bzy_status = null;
  var bzy_contextBox = null;
  var bzy_quick = null;
  var bzy_fileInput = null;
  var bzy_contextItem = null;
  var bzy_history = [];
  var bzy_sessionId = 0;
  var bzy_pending = false;
  var bzy_lastRequest = { type: 'chat' };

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
   * 读取本地保存的会话 id
   * @returns {number} 会话 id，未保存时为 0
   */
  function bzy_readSession() {
    try {
      return Number(bzy_global.localStorage.getItem(bzy_sessionKey)) || 0;
    } catch (bzy_err) {
      return 0;
    }
  }

  /**
   * 保存会话 id 到本地
   * @param {number} bzy_id - 后端返回的会话 id
   * @returns {void}
   */
  function bzy_saveSession(bzy_id) {
    try {
      bzy_global.localStorage.setItem(bzy_sessionKey, String(bzy_id));
    } catch (bzy_err) {
      /* 隐私模式下忽略 */
    }
  }

  /**
   * 滚动会话列表到底部
   * @returns {void}
   */
  function bzy_scrollBottom() {
    bzy_chat.scrollTop = bzy_chat.scrollHeight;
  }

  /**
   * 追加一条会话行（AI / 我）
   * @param {string} bzy_role - 角色：me 或 ai
   * @param {string} bzy_text - 消息文本
   * @returns {HTMLElement} 生成的消息行
   */
  function bzy_appendRow(bzy_role, bzy_text) {
    var bzy_row = bzy_doc.createElement('div');
    var bzy_ava = bzy_doc.createElement('span');
    var bzy_bubble = bzy_doc.createElement('div');

    bzy_row.className = 'bzy-sv-row' + (bzy_role === 'me' ? ' bzy-sv-row--me' : '');
    bzy_ava.className = 'bzy-sv-ava' + (bzy_role === 'me' ? ' bzy-sv-ava--me' : '');

    if (bzy_role === 'me') {
      var bzy_user = bzy_auth.getUser();
      bzy_ava.textContent = bzy_user ? bzy_auth.avatarText(bzy_user.nickname) : '我';
    } else {
      bzy_ava.textContent = '七';
    }

    bzy_bubble.className = 'bzy-sv-bubble';
    bzy_bubble.textContent = bzy_text;

    bzy_row.appendChild(bzy_ava);
    bzy_row.appendChild(bzy_bubble);
    bzy_chat.appendChild(bzy_row);
    bzy_scrollBottom();
    return bzy_row;
  }

  /**
   * 追加错误提示，并附带重试按钮
   * @param {string} bzy_text - 错误说明
   * @returns {HTMLElement} 错误消息行
   */
  function bzy_appendError(bzy_text) {
    var bzy_row = bzy_appendRow('ai', bzy_text);
    var bzy_bubble = bzy_row.querySelector('.bzy-sv-bubble');
    var bzy_retry = bzy_doc.createElement('button');

    bzy_bubble.classList.add('bzy-sv-bubble--error');
    bzy_retry.type = 'button';
    bzy_retry.className = 'bzy-sv-retry';
    bzy_retry.textContent = '重新发送';
    bzy_retry.addEventListener('click', function () {
      if (bzy_pending) {
        return;
      }
      bzy_row.remove();
      bzy_startRequest();
    });
    bzy_bubble.appendChild(bzy_retry);
    bzy_scrollBottom();
    return bzy_row;
  }

  /**
   * 显示 / 隐藏「正在输入」气泡
   * @param {boolean} bzy_show - 是否显示
   * @param {string} bzy_label - 可选的文字提示，如「正在识别图片…」
   * @returns {void}
   */
  function bzy_setTyping(bzy_show, bzy_label) {
    var bzy_old = bzy_chat.querySelector('[data-bzy-typing]');
    if (bzy_old) {
      bzy_old.remove();
    }
    if (!bzy_show) {
      return;
    }
    var bzy_row = bzy_doc.createElement('div');
    bzy_row.className = 'bzy-sv-row';
    bzy_row.setAttribute('data-bzy-typing', '1');
    bzy_row.innerHTML = bzy_label
      ? '<span class="bzy-sv-ava">七</span><div class="bzy-sv-bubble bzy-sv-typingtext">' + bzy_label + '</div>'
      : '<span class="bzy-sv-ava">七</span>' +
        '<div class="bzy-sv-bubble bzy-sv-typing"><span></span><span></span><span></span></div>';
    bzy_chat.appendChild(bzy_row);
    bzy_scrollBottom();
  }

  /**
   * 更新发送按钮与输入框的可用状态
   * @returns {void}
   */
  function bzy_updateSendState() {
    bzy_sendBtn.disabled = bzy_pending;
    bzy_sendBtn.textContent = bzy_pending ? '思考中' : '发送';
  }

  /**
   * 更新客服在线状态
   * @param {boolean} bzy_online - 是否连接成功
   * @returns {void}
   */
  function bzy_setStatus(bzy_online) {
    bzy_status.classList.toggle('bzy-sv-agent__status--off', !bzy_online);
    bzy_status.querySelector('span:last-child').textContent = bzy_online
      ? '在线 · 通常 3 秒内回复'
      : '未连接 · 请先启动 8503 后端';
  }

  /**
   * 拼接商品上下文，供首条消息带给模型
   * @param {Object} bzy_item - 商品对象
   * @returns {string} 上下文文本
   */
  function bzy_contextText(bzy_item) {
    return '【商品咨询】商品：' + bzy_item.title +
      '；价格：¥' + bzy_item.price +
      '；成色：' + (bzy_item.condition || '未标注') +
      '；所在地：' + ((bzy_item.seller && bzy_item.seller.city) || '大连') +
      '。请结合这件商品回答用户问题。';
  }

  /**
   * 渲染商品上下文小卡片
   * @returns {void}
   */
  function bzy_renderContext() {
    var bzy_id = bzy_query('product');
    if (!bzy_id) {
      return;
    }
    bzy_contextItem = bzy_data.get(bzy_id);
    if (!bzy_contextItem) {
      return;
    }
    bzy_contextBox.hidden = false;
    bzy_contextBox.innerHTML =
      '<img class="bzy-sv-context__img" src="' + bzy_page.escape(bzy_contextItem.img) + '" alt="' +
      bzy_page.escape(bzy_contextItem.title) + '">' +
      '<div class="bzy-sv-context__info">' +
        '<div class="bzy-sv-context__title">' + bzy_page.escape(bzy_contextItem.title) + '</div>' +
        '<div class="bzy-sv-context__price"><i>¥</i>' + bzy_page.escape(bzy_contextItem.price) + '</div>' +
      '</div>' +
      '<a class="bzy-sv-context__link" href="detail.html?id=' +
      encodeURIComponent(bzy_contextItem.id) + '">看详情</a>';
  }

  /**
   * 渲染快捷提问按钮
   * @returns {void}
   */
  function bzy_renderQuick() {
    var bzy_list = bzy_contextItem
      ? ['这件还在吗？', '可以再便宜一点吗？', '能包邮吗？', '成色怎么样？']
      : ['怎么发布闲置？', '如何申请退款？', '校园面交注意什么？', '账号怎么认证？'];

    bzy_quick.innerHTML = '';
    bzy_list.forEach(function (bzy_text) {
      var bzy_chip = bzy_doc.createElement('button');
      bzy_chip.type = 'button';
      bzy_chip.className = 'bzy-sv-chip';
      bzy_chip.textContent = bzy_text;
      bzy_chip.addEventListener('click', function () {
        bzy_sendMessage(bzy_text);
      });
      bzy_quick.appendChild(bzy_chip);
    });
  }

  /**
   * 重置会话：清空聊天记录与会话 id
   * @returns {void}
   */
  function bzy_resetChat() {
    if (bzy_pending) {
      bzy_page.toast('小七正在回复，请稍等一下下');
      return;
    }
    bzy_history = [];
    bzy_sessionId = 0;
    bzy_saveSession(0);
    bzy_chat.innerHTML = '<div class="bzy-sv-notice">以下内容由 AI 生成，仅供交易参考</div>';
    bzy_appendRow('ai', bzy_contextItem
      ? '你好，我是小七 👋\n看到你在咨询「' + bzy_contextItem.title + '」（¥' + bzy_contextItem.price + '），成色、配件、包邮或面交都可以问我，也可以直接发图让我看看实物。'
      : bzy_welcomeBase);
    bzy_page.toast('已开启新会话');
  }

  /**
   * 发送一条用户消息：追加气泡、写入历史并发起请求
   * @param {string} bzy_textArg - 快捷提问传入的文本
   * @returns {void}
   */
  function bzy_sendMessage(bzy_textArg) {
    if (bzy_pending) {
      return;
    }
    var bzy_text = String(bzy_textArg || bzy_input.value || '').trim();
    if (!bzy_text) {
      bzy_page.toast('先输入想问的问题吧');
      return;
    }

    bzy_text = bzy_text.slice(0, 300);
    bzy_input.value = '';
    bzy_appendRow('me', bzy_text);

    var bzy_apiText = bzy_text;
    if (bzy_history.length === 0 && bzy_contextItem) {
      bzy_apiText = bzy_contextText(bzy_contextItem) + '\n用户问题：' + bzy_text;
    }
    bzy_history.push({ role: 'user', content: bzy_text, api: bzy_apiText });
    bzy_lastRequest = { type: 'chat' };
    bzy_startRequest();
  }

  /**
   * 按上一次请求类型分发：文字走 /api/service-chat，图片走 /api/service-image
   * @returns {void}
   */
  function bzy_startRequest() {
    if (bzy_lastRequest && bzy_lastRequest.type === 'image') {
      bzy_requestImage();
      return;
    }
    bzy_requestChat();
  }

  /**
   * 调用后端客服接口并渲染回复
   * @returns {void}
   */
  function bzy_requestChat() {
    if (!bzy_history.length) {
      return;
    }

    bzy_pending = true;
    bzy_updateSendState();
    bzy_setTyping(true);

    var bzy_controller = new AbortController();
    var bzy_timer = setTimeout(function () {
      bzy_controller.abort();
    }, 60000);

    fetch(bzy_apiBase + '/api/service-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bzy_messages: bzy_history.map(function (bzy_msg) {
          return { role: bzy_msg.role, content: bzy_msg.api || bzy_msg.content };
        }),
        bzy_provider: 'siliconflow',
        bzy_session_id: bzy_sessionId,
        bzy_kb_mode: true
      }),
      signal: bzy_controller.signal
    }).then(function (bzy_res) {
      if (!bzy_res.ok) {
        throw new Error('接口返回 HTTP ' + bzy_res.status);
      }
      return bzy_res.json();
    }).then(function (bzy_json) {
      if (!bzy_json || bzy_json.code !== 0 || !bzy_json.data) {
        throw new Error((bzy_json && bzy_json.msg) || '接口返回数据异常');
      }
      var bzy_reply = bzy_json.data.bzy_reply || '我这边暂时没有组织好回答，可以换个问法再试一次。';
      bzy_sessionId = Number(bzy_json.data.bzy_session_id) || bzy_sessionId;
      bzy_saveSession(bzy_sessionId);
      bzy_history.push({ role: 'assistant', content: bzy_reply });
      bzy_setTyping(false);
      bzy_appendRow('ai', bzy_cleanReply(bzy_reply));
      bzy_setStatus(true);
    }).catch(function (bzy_err) {
      bzy_setTyping(false);
      if (bzy_err && bzy_err.name === 'AbortError') {
        bzy_appendError('小七想了太久（超过 60 秒），请点击下方按钮重新发送。');
        return;
      }
      if (bzy_err instanceof TypeError) {
        bzy_setStatus(false);
        bzy_appendError('无法连接 AI 服务（' + bzy_apiBase + '）。\n请确认已启动后端：在 backend 目录运行 npm start，然后点「重新发送」。');
        return;
      }
      bzy_appendError('这次回复失败了：' + (bzy_err && bzy_err.message ? bzy_err.message : '未知错误') + '，可以点下方按钮重试。');
    }).finally(function () {
      clearTimeout(bzy_timer);
      bzy_pending = false;
      bzy_updateSendState();
      bzy_scrollBottom();
    });
  }

  /**
   * 去掉模型回复里的 Markdown 粗体标记，气泡按纯文本展示
   * @param {string} bzy_text - 模型原始回复
   * @returns {string} 清理后的文本
   */
  function bzy_cleanReply(bzy_text) {
    return String(bzy_text || '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*\*/g, '');
  }

  /**
   * 追加一条居中提示（如图片识别结果）
   * @param {string} bzy_text - 提示文字
   * @returns {void}
   */
  function bzy_appendNotice(bzy_text) {
    var bzy_node = bzy_doc.createElement('div');
    bzy_node.className = 'bzy-sv-notice';
    bzy_node.textContent = bzy_text;
    bzy_chat.appendChild(bzy_node);
    bzy_scrollBottom();
  }

  /**
   * 追加一条图片消息（右侧）
   * @param {string} bzy_dataUrl - 压缩后的图片 data URL
   * @param {string} bzy_caption - 用户同时输入的文字
   * @returns {void}
   */
  function bzy_appendImageRow(bzy_dataUrl, bzy_caption) {
    var bzy_row = bzy_doc.createElement('div');
    var bzy_ava = bzy_doc.createElement('span');
    var bzy_bubble = bzy_doc.createElement('div');
    var bzy_img = bzy_doc.createElement('img');
    var bzy_user = bzy_auth.getUser();

    bzy_row.className = 'bzy-sv-row bzy-sv-row--me';
    bzy_ava.className = 'bzy-sv-ava bzy-sv-ava--me';
    bzy_ava.textContent = bzy_user ? bzy_auth.avatarText(bzy_user.nickname) : '我';
    bzy_bubble.className = 'bzy-sv-bubble bzy-sv-bubble--img';
    bzy_img.src = bzy_dataUrl;
    bzy_img.alt = '我发送的图片';
    bzy_bubble.appendChild(bzy_img);

    if (bzy_caption) {
      var bzy_cap = bzy_doc.createElement('p');
      bzy_cap.className = 'bzy-sv-imgcap';
      bzy_cap.textContent = bzy_caption;
      bzy_bubble.appendChild(bzy_cap);
    }

    bzy_row.appendChild(bzy_ava);
    bzy_row.appendChild(bzy_bubble);
    bzy_chat.appendChild(bzy_row);
    bzy_scrollBottom();
  }

  /**
   * 读取并压缩图片，最长边不超过 1280px，输出 JPEG data URL
   * @param {File} bzy_file - 用户选择的图片文件
   * @returns {Promise<string>} 压缩后的 data URL
   */
  function bzy_compressImage(bzy_file) {
    return new Promise(function (bzy_resolve, bzy_reject) {
      var bzy_reader = new FileReader();
      bzy_reader.onerror = function () {
        bzy_reject(new Error('图片读取失败'));
      };
      bzy_reader.onload = function () {
        var bzy_img = new Image();
        bzy_img.onerror = function () {
          bzy_reject(new Error('无法解析这张图片'));
        };
        bzy_img.onload = function () {
          var bzy_max = 1280;
          var bzy_scale = Math.min(1, bzy_max / Math.max(bzy_img.width, bzy_img.height));
          var bzy_canvas = bzy_doc.createElement('canvas');
          bzy_canvas.width = Math.max(1, Math.round(bzy_img.width * bzy_scale));
          bzy_canvas.height = Math.max(1, Math.round(bzy_img.height * bzy_scale));
          bzy_canvas.getContext('2d').drawImage(bzy_img, 0, 0, bzy_canvas.width, bzy_canvas.height);
          bzy_resolve(bzy_canvas.toDataURL('image/jpeg', 0.82));
        };
        bzy_img.src = bzy_reader.result;
      };
      bzy_reader.readAsDataURL(bzy_file);
    });
  }

  /**
   * 处理用户选择的图片：校验、压缩、展示并发起图片咨询
   * @param {File} bzy_file - 用户选择的文件
   * @returns {void}
   */
  function bzy_handleFile(bzy_file) {
    if (!bzy_file) {
      return;
    }
    if (bzy_pending) {
      bzy_page.toast('小七正在回复，请稍等一下下');
      return;
    }
    if (!/^image\//.test(bzy_file.type)) {
      bzy_page.toast('请选择 jpg、png 等图片文件');
      return;
    }
    if (bzy_file.size > 10 * 1024 * 1024) {
      bzy_page.toast('图片太大啦，请选择 10MB 以内的图片');
      return;
    }

    var bzy_question = String(bzy_input.value || '').trim().slice(0, 300);
    bzy_input.value = '';
    bzy_page.toast('正在处理图片…');

    bzy_compressImage(bzy_file).then(function (bzy_dataUrl) {
      bzy_appendImageRow(bzy_dataUrl, bzy_question);
      bzy_lastRequest = { type: 'image', image: bzy_dataUrl, question: bzy_question };
      bzy_startRequest();
    }).catch(function (bzy_err) {
      bzy_page.toast(bzy_err.message || '图片处理失败，请换一张试试');
    });
  }

  /**
   * 调用后端图片咨询接口：先视觉识别，再由客服模型回复
   * @returns {void}
   */
  function bzy_requestImage() {
    var bzy_req = bzy_lastRequest;
    if (!bzy_req || !bzy_req.image) {
      return;
    }

    bzy_pending = true;
    bzy_updateSendState();
    bzy_setTyping(true, '正在识别图片并思考…');

    var bzy_controller = new AbortController();
    var bzy_timer = setTimeout(function () {
      bzy_controller.abort();
    }, 90000);

    fetch(bzy_apiBase + '/api/service-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bzy_image: bzy_req.image,
        bzy_question: bzy_req.question || '',
        bzy_messages: bzy_history.map(function (bzy_msg) {
          return { role: bzy_msg.role, content: bzy_msg.api || bzy_msg.content };
        }),
        bzy_provider: 'siliconflow',
        bzy_session_id: bzy_sessionId
      }),
      signal: bzy_controller.signal
    }).then(function (bzy_res) {
      if (!bzy_res.ok) {
        throw new Error('接口返回 HTTP ' + bzy_res.status);
      }
      return bzy_res.json();
    }).then(function (bzy_json) {
      if (!bzy_json || bzy_json.code !== 0 || !bzy_json.data) {
        throw new Error((bzy_json && bzy_json.msg) || '图片咨询返回异常');
      }

      var bzy_data = bzy_json.data;
      var bzy_reply = bzy_data.bzy_reply || '我看到了图片，但暂时没组织好回答，可以补充一句你想问什么吗？';
      var bzy_desc = bzy_data.bzy_image_description || '';

      bzy_sessionId = Number(bzy_data.bzy_session_id) || bzy_sessionId;
      bzy_saveSession(bzy_sessionId);
      bzy_setTyping(false);

      if (bzy_desc) {
        bzy_appendNotice('图片识别：' + bzy_desc);
      }
      bzy_appendRow('ai', bzy_cleanReply(bzy_reply));

      bzy_history.push({
        role: 'user',
        content: '[图片]' + (bzy_req.question ? ' ' + bzy_req.question : ''),
        api: '用户发送了一张图片。\n【图片识别结果】' + bzy_desc +
          (bzy_req.question ? '\n【用户补充说明】' + bzy_req.question : '')
      });
      bzy_history.push({ role: 'assistant', content: bzy_reply });
      bzy_setStatus(true);
    }).catch(function (bzy_err) {
      bzy_setTyping(false);
      if (bzy_err && bzy_err.name === 'AbortError') {
        bzy_appendError('图片识别超过 90 秒，请点击下方按钮重新发送。');
        return;
      }
      if (bzy_err instanceof TypeError) {
        bzy_setStatus(false);
        bzy_appendError('无法连接图片识别服务（' + bzy_apiBase + '）。\n请确认后端已启动，再点「重新发送」。');
        return;
      }
      bzy_appendError('图片咨询失败了：' + (bzy_err && bzy_err.message ? bzy_err.message : '未知错误') + '，可以点下方按钮重试。');
    }).finally(function () {
      clearTimeout(bzy_timer);
      bzy_pending = false;
      bzy_updateSendState();
      bzy_scrollBottom();
    });
  }

  /**
   * 页面初始化：绑定事件、渲染上下文与欢迎语、探测后端状态
   * @returns {void}
   */
  function bzy_init() {
    bzy_chat = bzy_page.get('[data-bzy-chat]');
    bzy_input = bzy_page.get('[data-bzy-input]');
    bzy_sendBtn = bzy_page.get('[data-bzy-send]');
    bzy_status = bzy_page.get('[data-bzy-status]');
    bzy_contextBox = bzy_page.get('[data-bzy-context]');
    bzy_quick = bzy_page.get('[data-bzy-quick]');
    bzy_fileInput = bzy_page.get('[data-bzy-file]');
    bzy_sessionId = bzy_readSession();

    bzy_renderContext();
    bzy_renderQuick();
    bzy_appendRow('ai', bzy_contextItem
      ? '你好，我是小七 👋\n看到你在咨询「' + bzy_contextItem.title + '」（¥' + bzy_contextItem.price + '），成色、配件、包邮或面交都可以问我，也可以直接发图让我看看实物。'
      : bzy_welcomeBase);

    bzy_sendBtn.addEventListener('click', function () {
      bzy_sendMessage();
    });

    bzy_input.addEventListener('keydown', function (bzy_event) {
      if (bzy_event.key === 'Enter' && !bzy_event.shiftKey) {
        bzy_event.preventDefault();
        bzy_sendMessage();
      }
    });

    bzy_page.get('[data-bzy-reset]').addEventListener('click', bzy_resetChat);

    bzy_page.get('[data-bzy-pick]').addEventListener('click', function () {
      if (bzy_pending) {
        bzy_page.toast('小七正在回复，请稍等一下下');
        return;
      }
      bzy_fileInput.click();
    });

    bzy_fileInput.addEventListener('change', function () {
      var bzy_file = bzy_fileInput.files && bzy_fileInput.files[0];
      bzy_fileInput.value = '';
      bzy_handleFile(bzy_file);
    });

    bzy_updateSendState();

    fetch(bzy_apiBase + '/api/bzy_health', { method: 'GET' })
      .then(function (bzy_res) {
        return bzy_res.json();
      })
      .then(function (bzy_json) {
        bzy_setStatus(bzy_json && bzy_json.code === 0);
      })
      .catch(function () {
        bzy_setStatus(false);
      });
  }

  if (bzy_doc.readyState === 'loading') {
    bzy_doc.addEventListener('DOMContentLoaded', bzy_init);
  } else {
    bzy_init();
  }
})(window, document);
