const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// 启用CORS和JSON解析
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 创建存储目录
const STORAGE_DIR = path.join(__dirname, '..', 'storage');
const IMAGES_DIR = path.join(STORAGE_DIR, 'images');
if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true });
if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });

// 内存存储用于处理base64图片
const storage = multer.memoryStorage();
const upload = multer({ storage });

// 数据存储
let collections = [];
const DATA_FILE = path.join(STORAGE_DIR, 'collections.json');

// 加载已有数据
if (fs.existsSync(DATA_FILE)) {
  try {
    collections = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    console.log('No existing data');
  }
}

// 保存数据函数
function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(collections, null, 2));
}

// 接收采集数据
app.post('/api/collect', (req, res) => {
  const { meta, selection, screenshot, timestamp } = req.body;
  
  if (!selection || !Array.isArray(selection)) {
    return res.status(400).json({ error: 'Invalid selection data' });
  }

  // 保存截图
  let screenshotPath = null;
  if (screenshot && screenshot.startsWith('data:image')) {
    const base64Data = screenshot.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const filename = `screenshot_${Date.now()}.png`;
    screenshotPath = path.join(IMAGES_DIR, filename);
    fs.writeFileSync(screenshotPath, buffer);
  }

  const collection = {
    id: Date.now().toString(),
    timestamp: timestamp || Date.now(),
    meta: meta || {},
    selection: selection,
    screenshotPath: screenshotPath ? `/images/${path.basename(screenshotPath)}` : null,
    tags: [],
    category: 'uncategorized'
  };

  collections.unshift(collection);
  saveData();

  res.json({ 
    success: true, 
    id: collection.id,
    message: `Collected ${selection.length} elements` 
  });
});

// 获取所有采集数据
app.get('/api/collections', (req, res) => {
  res.json(collections);
});

// 获取单条数据
app.get('/api/collections/:id', (req, res) => {
  const item = collections.find(c => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// 更新分类和标签
app.patch('/api/collections/:id', (req, res) => {
  const item = collections.find(c => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  
  const { category, tags } = req.body;
  if (category) item.category = category;
  if (tags) item.tags = tags;
  
  saveData();
  res.json({ success: true, item });
});

// 删除数据
app.delete('/api/collections/:id', (req, res) => {
  const index = collections.findIndex(c => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  
  const item = collections[index];
  // 删除关联的截图文件
  if (item.screenshotPath) {
    const fullPath = path.join(STORAGE_DIR, item.screenshotPath);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }
  
  collections.splice(index, 1);
  saveData();
  res.json({ success: true });
});

// 静态文件服务
app.use('/images', express.static(IMAGES_DIR));
app.use(express.static(path.join(__dirname, '..', 'docs')));
app.use(express.static(path.join(__dirname, '..')));

// 管理页面
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// 书签工具页面
app.get('/bookmarklet.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'docs', 'activation.html'));
});

// 激活页面
app.get('/activation.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'docs', 'activation.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Web Select Skill Server running at http://localhost:${PORT}`);
  console.log(`📁 Storage: ${STORAGE_DIR}`);
});
