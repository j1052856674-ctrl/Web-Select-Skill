// extractor.js - 元素结构与样式提取

/**
 * 提取元素完整信息（结构 + 样式 + 内容）
 */
export function extractElement(element, options = {}) {
  if (!element || typeof element !== 'object') {
    throw new Error('element 必须为对象');
  }

  const { maxTextLength = 100, maxChildren = 5 } = options;

  return {
    tag: element.tagName || '',
    id: element.id || undefined,
    className: typeof element.className === 'string' ? element.className : undefined,
    attributes: extractKeyAttributes(element),
    text: extractText(element, maxTextLength),
    children: extractChildren(element, { ...options, maxChildren })
  };
}

/**
 * 提取元素关键属性
 */
function extractKeyAttributes(element) {
  const attrs = {};
  if (!element.attributes) return attrs;

  // 只提取关键属性，避免采集过多无用信息
  const keyAttributes = ['href', 'src', 'alt', 'title', 'placeholder', 'value', 'type', 'name', 'id', 'class'];

  if (typeof element.attributes.length === 'number') {
    // 浏览器环境
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];
      // 只提取关键属性，排除内部属性和事件处理器
      if (keyAttributes.includes(attr.name) && !attr.name.startsWith('on') && !attr.name.startsWith('__')) {
        // 处理 href 属性，只标记为超链接，不保留具体内容
        if (attr.name === 'href') {
          attrs[attr.name] = true;
        } else {
          attrs[attr.name] = attr.value;
        }
      }
    }
  } else {
    // Mock 环境
    for (let k in element.attributes) {
      // 只提取关键属性
      if (keyAttributes.includes(k)) {
        // 处理 href 属性，只标记为超链接，不保留具体内容
        if (k === 'href') {
          attrs[k] = true;
        } else {
          attrs[k] = element.attributes[k];
        }
      }
    }
  }
  return attrs;
}

/**
 * 提取元素文本内容
 */
function extractText(element, maxLength = 200) {
  const text = (element.textContent || '').trim();
  return text.length > maxLength ? text.slice(0, maxLength - 3) + '...' : text;
}

/**
 * 提取元素 HTML
 */
function extractHtml(element, maxLength = 500) {
  const html = element.outerHTML || '';
  return html.length > maxLength ? html.slice(0, maxLength - 3) + '...' : html;
}

/**
 * 提取子元素
 */
function extractChildren(element, options) {
  if (!element.children && !element.childNodes) return [];
  const { maxChildren = 3 } = options;
  const children = Array.from(element.children || element.childNodes)
    .filter(child => child.nodeType === 1) // 只处理元素节点
    .slice(0, maxChildren); // 限制子元素数量
  return children.map(child => extractElement(child, options));
}

/**
 * 提取计算样式（关键样式属性）
 */
function extractComputedStyles(element) {
  if (typeof window === 'undefined' || !window.getComputedStyle) return {};

  const computed = window.getComputedStyle(element);
  const importantStyles = [
    'display', 'position', 'width', 'height', 'top', 'left', 'right', 'bottom',
    'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
    'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'border', 'borderRadius', 'background', 'backgroundColor', 'color',
    'fontSize', 'fontFamily', 'fontWeight', 'lineHeight', 'textAlign',
    'flex', 'flexDirection', 'justifyContent', 'alignItems', 'gap',
    'grid', 'gridTemplateColumns', 'gridTemplateRows', 'opacity', 'zIndex',
    'overflow', 'boxShadow'
  ];

  const styles = {};
  for (const prop of importantStyles) {
    const value = computed[prop];
    if (value && value !== 'initial' && value !== 'none' && value !== 'auto') {
      // 转换为 camelCase 属性名
      const cssProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase();
      styles[cssProp] = value;
    }
  }

  return styles;
}

/**
 * 标准化边界数据
 */
function normalizeBounds(rect) {
  return {
    x: Math.round(rect.x || rect.left || 0),
    y: Math.round(rect.y || rect.top || 0),
    width: Math.round(rect.width || 0),
    height: Math.round(rect.height || 0)
  };
}

/**
 * 批量提取元素（用于区域采集）
 */
export function extractElements(elements, options = {}) {
  return elements.map(item => {
    if (item.element) {
      return extractElement(item.element, options);
    }
    return extractElement(item, options);
  });
}

/**
 * 创建简化版元素摘要（用于列表展示）
 */
export function createElementSummary(element, bounds) {
  const rect = bounds || element.getBoundingClientRect();
  return {
    selector: generateSelector(element),
    tag: element.tagName?.toLowerCase() || '',
    text: (element.textContent || '').trim().slice(0, 100),
    html: (element.outerHTML || '').slice(0, 320),
    bounds: {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    }
  };
}

/**
 * 生成元素选择器
 */
function generateSelector(el) {
  let selector = el.tagName?.toLowerCase() || 'div';
  if (el.id) selector += '#' + el.id;
  if (el.className && typeof el.className === 'string') {
    const classes = el.className.split(/\s+/).filter(c => c);
    if (classes.length > 0) selector += '.' + classes[0];
  }
  return selector;
}

// 兼容旧导出
export { extractElement as default };
