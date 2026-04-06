// overlay.js - 框选高亮与覆盖层管理

/**
 * 创建区域框选覆盖层
 */
export function createAreaBox(x, y) {
  const box = document.createElement('div');
  box.className = 'wss-area-box';
  box.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    width: 0px;
    height: 0px;
    z-index: 2147483647;
    pointer-events: none;
    border: 2.5px dashed #41e5f9;
    background: rgba(64,191,255,0.15);
    box-shadow: 0 2px 12px 1px #41e5f955;
    border-radius: 10px;
    opacity: 1;
    user-select: none;
    transition: box-shadow .15s;
  `;

  // 尺寸提示
  const dimTip = document.createElement('div');
  dimTip.className = 'wss-dim-tip';
  dimTip.style.cssText = `
    position: absolute;
    right: 9px;
    bottom: 6px;
    color: #0055d3;
    font-size: 15px;
    font-weight: 800;
    background: rgba(255,255,255,.8);
    border-radius: 6px;
    padding: 2px 10px 1px 9px;
    pointer-events: none;
  `;
  dimTip.innerText = '0×0';
  box.appendChild(dimTip);

  return { box, dimTip };
}

/**
 * 更新区域框尺寸
 */
export function updateAreaBox(areaBox, dimTip, startX, startY, currentX, currentY) {
  const x = Math.min(startX, currentX);
  const y = Math.min(startY, currentY);
  const w = Math.abs(startX - currentX);
  const h = Math.abs(startY - currentY);

  areaBox.style.left = x + 'px';
  areaBox.style.top = y + 'px';
  areaBox.style.width = w + 'px';
  areaBox.style.height = h + 'px';
  dimTip.innerText = `${w}×${h}`;

  return { x, y, width: w, height: h };
}

/**
 * 创建确认/取消按钮
 */
export function createConfirmButtons(onConfirm, onCancel) {
  const btnStyle = `
    position: absolute;
    z-index: 2147483648;
    border: none;
    border-radius: 43%;
    width: 36px;
    height: 36px;
    font-size: 21px;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 8px #0075e744;
    font-weight: 800;
    cursor: pointer;
    pointer-events: auto;
  `;

  const confirmBtn = document.createElement('button');
  confirmBtn.innerText = '✓';
  confirmBtn.className = 'wss-confirm-btn';
  confirmBtn.style.cssText = btnStyle + 'background: #25e574; right: -18px; bottom: -20px;';
  confirmBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onConfirm?.();
  };

  const cancelBtn = document.createElement('button');
  cancelBtn.innerText = '✗';
  cancelBtn.className = 'wss-cancel-btn';
  cancelBtn.style.cssText = btnStyle + 'background: #ff4b72; right: 24px; bottom: -20px;';
  cancelBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onCancel?.();
  };

  return { confirmBtn, cancelBtn };
}

/**
 * 创建点选确认按钮
 */
export function createPointConfirmButton(onConfirm) {
  const btn = document.createElement('button');
  btn.innerText = '✓';
  btn.className = 'wss-confirm-btn';
  btn.style.cssText = `
    position: absolute;
    left: 38px;
    top: -10px;
    z-index: 2147483648;
    border: none;
    border-radius: 43%;
    width: 36px;
    height: 36px;
    font-size: 21px;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 8px #0075e744;
    font-weight: 800;
    cursor: pointer;
    pointer-events: auto;
    background: #25e574;
  `;
  btn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onConfirm?.();
    btn.remove();
  };

  return btn;
}

/**
 * 高亮元素
 */
export function highlightElement(element, color = '#7fffc8', width = '2.5px') {
  if (!element) return () => {};
  const originalOutline = element.style.outline;
  element.style.outline = `${width} solid ${color}`;

  return () => {
    element.style.outline = originalOutline;
  };
}

/**
 * 移除所有高亮
 */
export function removeAllHighlights(elements) {
  elements.forEach(el => {
    if (el && el.style) el.style.outline = '';
  });
}

/**
 * 判断标签是否应该被忽略
 */
export function shouldIgnoreTag(tagName) {
  if (!tagName || typeof tagName !== 'string') return true;
  const ignoreList = ['script', 'style', 'meta', 'link', 'head', 'title', 'noscript', 'iframe', 'svg', 'path'];
  return ignoreList.includes(tagName.toLowerCase());
}

/**
 * 终极冒泡阻断 - 阻止在按钮上触发新框选
 */
export function setupBubbleBlock() {
  const handler = (e) => {
    let node = e.target;
    while (node) {
      if (node.classList && (node.classList.contains('wss-confirm-btn') || node.classList.contains('wss-cancel-btn'))) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      node = node.parentNode;
    }
  };

  document.addEventListener('mousedown', handler, true);
  return () => document.removeEventListener('mousedown', handler, true);
}

/**
 * 构建覆盖层状态
 */
export function buildOverlayState(options = {}) {
  return {
    visible: !!options.visible,
    message: options.message || '',
    highlight: !!options.highlight,
    customStyle: options.customStyle || {},
  };
}

// 兼容旧导出
export { shouldIgnoreTag as default };
