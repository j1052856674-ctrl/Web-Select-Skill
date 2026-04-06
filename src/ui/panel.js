// panel.js - 浮层面板管理与内容展示

/**
 * 创建面板 HTML 结构
 */
export function createPanelHtml(options = {}) {
  const {
    title = 'web_select_skill',
    width = 360,
    theme = 'dark'
  } = options;

  const isDark = theme === 'dark';
  const bg = isDark ? '#23272c' : '#ffffff';
  const color = isDark ? '#fcfcfc' : '#222';
  const accent = '#27e3f7';

  return `
  <style>
    .wss-floating-panel {
      position: fixed;
      top: 60px;
      right: 40px;
      width: ${width}px;
      background: ${bg};
      color: ${color};
      z-index: 2147483647;
      border-radius: 16px;
      box-shadow: 0 6px 32px #27e3f722;
      padding: 20px 16px 17px 18px !important;
      border: 2px solid #2fc9e6;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .wss-floating-panel .active { background: #27e3f7 !important; color: #16232a !important; }
    .wss-close {
      position: absolute;
      top: 7px;
      right: 13px;
      background: #ff4b72;
      border: none;
      color: #fff;
      font-weight: 800;
      border-radius: 8px;
      font-size: 19px !important;
      padding: 7px 21px !important;
      cursor: pointer;
    }
    .wss-btn {
      margin: 0 13px 0 0;
      padding: 7px 22px;
      font-size: 15px;
      border-radius: 8px;
      border: none;
      background: #27e3f7;
      color: #18242a;
      font-weight: bold;
      cursor: pointer;
      transition: all .2s;
    }
    .wss-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 8px #27e3f755; }
    .wss-btn.active { background: #19cdff !important; color: #fff; }
    .wss-content-box {
      background: ${isDark ? '#181c26' : '#f5f5f5'};
      margin: 12px 0 0 0;
      border-radius: 10px;
      padding: 13px 10px 10px 13px !important;
      color: #21bfff;
      font-size: 14px !important;
      min-height: 50px;
      max-height: 330px;
      overflow: auto;
      word-break: break-all;
      white-space: pre-wrap;
      box-shadow: 0 4px 21px #0461eb0a;
      border: 1.4px solid #232e3c;
    }
    .wss-copy-btn {
      margin: 8px 0 6px 0;
      padding: 3px 17px 3px 16px;
      font-size: 14px;
      background: #19cdff;
      color: #17232d;
      font-weight: bold;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: all .2s;
    }
    .wss-copy-btn:hover { background: #4dd8ff; }
    .wss-tip {
      font-size: 15px;
      color: #ff4b72;
      background: rgba(255,76,114,0.09);
      padding: 7px 12px;
      border-radius: 8px;
      margin-bottom: 8px;
    }
    .wss-empty { color: #888; font-style: italic; }
  </style>
  <div class="wss-floating-panel">
    <button class="wss-close" id="wss_close">关闭</button>
    <h2 style="margin:0 0 13px 0; color:${accent};">${title}</h2>
    <div style="margin:14px 0 8px 0;">
      <button class="wss-btn" id="wss_mode_point">点选采集</button>
      <button class="wss-btn" id="wss_mode_area">区域截图</button>
    </div>
    <div class="wss-tip" id="wss_tip">
      TIP：区域截图拖拽后框右下出现✓✗小按钮，确认采集将展示内容预览及结构。点选模式与区域互斥，ESC退出。
    </div>
    <div class="wss-content-box">
      <div id="wss_content_display" class="wss-empty">等待采集或拖拽...</div>
      <button class="wss-copy-btn" style="display:none;" id="wss_copy_btn">复制内容</button>
    </div>
  </div>`;
}

/**
 * 初始化面板到 Shadow DOM
 */
export function initPanel(containerId = 'wss_floating_panel_host') {
  // 检查是否已存在
  if (window.__WSS_BK_ACTIVATED) {
    console.log('WSS 已激活');
    return null;
  }
  window.__WSS_BK_ACTIVATED = 1;

  // 创建宿主容器
  const host = document.createElement('div');
  host.id = containerId;
  document.body.appendChild(host);

  // 附加 Shadow DOM
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = createPanelHtml();

  return { host, shadow };
}

/**
 * 销毁面板
 */
export function destroyPanel(host) {
  window.__WSS_BK_ACTIVATED = 0;
  if (host && host.parentNode) {
    host.parentNode.removeChild(host);
  }
}

/**
 * 显示内容到面板
 */
export function displayContent(shadow, content, options = {}) {
  const displayEl = shadow.getElementById('wss_content_display');
  const copyBtn = shadow.getElementById('wss_copy_btn');

  if (!displayEl) return;

  if (content) {
    displayEl.innerText = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
    displayEl.classList.remove('wss-empty');
    if (copyBtn) copyBtn.style.display = '';
  } else {
    displayEl.innerText = options.emptyMessage || '等待采集或拖拽...';
    displayEl.classList.add('wss-empty');
    if (copyBtn) copyBtn.style.display = 'none';
  }
}

/**
 * 更新按钮状态
 */
export function updateButtonState(shadow, mode) {
  const pointBtn = shadow.getElementById('wss_mode_point');
  const areaBtn = shadow.getElementById('wss_mode_area');

  if (pointBtn) pointBtn.classList.toggle('active', mode === 'point');
  if (areaBtn) areaBtn.classList.toggle('active', mode === 'area');
}

/**
 * 更新提示文本
 */
export function updateTip(shadow, message) {
  const tipEl = shadow.getElementById('wss_tip');
  if (tipEl) tipEl.innerText = message;
}

/**
 * 绑定面板事件
 */
export function bindPanelEvents(shadow, handlers = {}) {
  const { onClose, onPointMode, onAreaMode, onCopy } = handlers;

  const closeBtn = shadow.getElementById('wss_close');
  const pointBtn = shadow.getElementById('wss_mode_point');
  const areaBtn = shadow.getElementById('wss_mode_area');
  const copyBtn = shadow.getElementById('wss_copy_btn');

  if (closeBtn && onClose) closeBtn.onclick = onClose;
  if (pointBtn && onPointMode) pointBtn.onclick = onPointMode;
  if (areaBtn && onAreaMode) areaBtn.onclick = onAreaMode;
  if (copyBtn && onCopy) copyBtn.onclick = onCopy;
}

/**
 * 构建通用面板 HTML 字符串（兼容旧版）
 */
export function buildPanelHtml(opts = {}) {
  const id = opts.id ? ` id="${opts.id}"` : '';
  const style = opts.style ? ` style="${opts.style}"` : '';
  const title = opts.title ? `<div class="panel-title">${opts.title}</div>` : '';
  const body = opts.body ? `<div class="panel-body">${opts.body}</div>` : '';
  const footer = opts.footer ? `<div class="panel-footer">${opts.footer}</div>` : '';
  return `<div class="panel"${id}${style}>${title}${body}${footer}</div>`;
}

// 兼容旧导出
export { buildPanelHtml as default };
