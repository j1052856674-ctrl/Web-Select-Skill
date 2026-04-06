// selector.js - 元素选择策略

/**
 * 判断元素中心点是否在区域内
 */
function inRectByCenter(bounds, rect) {
  const cx = bounds.x + bounds.width / 2;
  const cy = bounds.y + bounds.height / 2;
  return (
    cx >= rect.x &&
    cx <= rect.x + rect.width &&
    cy >= rect.y &&
    cy <= rect.y + rect.height
  );
}

/**
 * 判断两个矩形是否相交
 */
function hasIntersect(bounds, rect) {
  return !(
    bounds.x + bounds.width < rect.x ||
    rect.x + rect.width < bounds.x ||
    bounds.y + bounds.height < rect.y ||
    rect.y + rect.height < bounds.y
  );
}

/**
 * 根据中心点在区域内筛选元素
 */
export function pickByCenter(items, rect) {
  return items.filter((item) => inRectByCenter(item.bounds, rect));
}

/**
 * 根据相交关系筛选元素
 */
export function pickByIntersect(items, rect) {
  return items.filter((item) => hasIntersect(item.bounds, rect));
}

/**
 * 应用最大限制数量
 */
export function applyLimit(items, max = 50) {
  const normalizedMax = Math.max(0, Math.floor(Number(max) || 0));
  if (normalizedMax <= 0) return [];
  return items.slice(0, normalizedMax);
}

/**
 * 获取页面中所有候选元素
 */
export function getAllElements(excludeHosts = [], minSize = { width: 15, height: 15 }) {
  const elements = Array.from(document.body.getElementsByTagName('*'));
  return elements
    .filter(el => {
      // 排除宿主容器
      for (const host of excludeHosts) {
        if (host && (host.contains(el) || el === host)) return false;
      }
      const box = el.getBoundingClientRect();
      return box.width > minSize.width && box.height > minSize.height;
    })
    .map(el => ({
      element: el,
      bounds: normalizeBounds(el.getBoundingClientRect())
    }));
}

/**
 * 标准化边界数据
 */
function normalizeBounds(rect) {
  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    top: Math.round(rect.top),
    left: Math.round(rect.left),
    right: Math.round(rect.right),
    bottom: Math.round(rect.bottom)
  };
}

/**
 * 选择区域内元素（使用相交策略）
 */
export function selectElementsInArea(areaRect, options = {}) {
  const { excludeHosts = [], maxResults = 30, hitPolicy = 'intersect' } = options;
  const allElements = getAllElements(excludeHosts);
  const items = allElements.map(item => ({
    ...item,
    selector: generateSelector(item.element)
  }));

  let filtered;
  if (hitPolicy === 'center') {
    filtered = pickByCenter(items, areaRect);
  } else {
    filtered = pickByIntersect(items, areaRect);
  }

  return applyLimit(filtered, maxResults);
}

/**
 * 生成元素选择器
 */
function generateSelector(el) {
  let selector = el.tagName.toLowerCase();
  if (el.id) selector += '#' + el.id;
  if (el.className && typeof el.className === 'string') {
    const classes = el.className.split(/\s+/).filter(c => c && !c.startsWith('wss-'));
    if (classes.length > 0) selector += '.' + classes.slice(0, 2).join('.');
  }
  return selector;
}
