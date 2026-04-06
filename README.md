# Web Select Skill - 网页元素采集工具

![Web Select Skill](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=web%20scraping%20tool%20dashboard%20interface%20with%20modern%20design&image_size=landscape_16_9)

## 项目简介

Web Select Skill 是一个功能强大的网页元素采集工具，支持点选和框选模式，可以帮助用户快速采集网页上的元素、组件和截图，并提供直观的管理后台和数据分析功能。

### 核心功能

- ✅ 点选模式：精确选择单个网页元素
- ✅ 框选模式：批量选择区域内的元素
- ✅ 截图功能：自动捕获选中元素的截图
- ✅ 管理后台：可视化管理所有采集数据
- ✅ 数据导出：支持 Markdown、JSON、CSV 格式
- ✅ 数据分析：提供采集趋势和统计数据
- ✅ 响应式设计：适配不同屏幕尺寸

## 快速开始

### 方法一：一键启动（推荐）

1. **下载项目**
   - 克隆或下载本项目到本地

2. **运行启动脚本**
   - Windows 用户：双击 `start.bat` 文件
   - Linux/Mac 用户：在终端中运行 `bash start.sh`

3. **访问管理后台**
   - 打开浏览器，访问 `http://localhost:3000`

4. **获取书签工具**
   - 在管理后台点击「获取书签工具」按钮
   - 将生成的书签拖拽到浏览器书签栏

### 方法二：手动安装

1. **安装依赖**
   ```bash
   npm install
   ```

2. **构建书签工具**
   ```bash
   npm run build:bookmarklet
   ```

3. **启动服务器**
   ```bash
   npm run start:server
   ```

4. **访问管理后台**
   - 打开浏览器，访问 `http://localhost:3000`

## 使用方法

### 1. 添加书签工具

1. 访问 `http://localhost:3000/bookmarklet.html`
2. 复制页面中的 JavaScript 代码
3. 在浏览器中创建新书签，将代码粘贴到 URL 字段
4. 保存书签到书签栏

### 2. 采集网页元素

1. 打开要采集的网页
2. 点击书签栏中的「网页采集」书签
3. 选择采集模式：
   - **点选模式**：点击单个元素进行选择
   - **框选模式**：按住鼠标左键拖动选择区域
4. 点击元素上的「勾」按钮确认采集
5. 采集的数据会自动发送到管理后台

### 3. 管理采集数据

1. 访问 `http://localhost:3000`
2. 在管理后台中查看所有采集数据
3. 使用筛选和搜索功能找到特定数据
4. 点击卡片查看详细信息
5. 导出数据为 Markdown、JSON 或 CSV 格式

### 4. 数据分析

1. 在管理后台查看统计卡片，了解采集概况
2. 查看采集趋势图表，分析采集数据的变化
3. 按天、按周、按月查看趋势数据

## 项目结构

```
web-select-skill/
├── docs/            # 文档和书签工具页面
├── server/          # 服务器代码和管理后台
├── src/             # 源代码
│   ├── core/        # 核心功能模块
│   └── ui/          # UI 相关模块
├── storage/         # 存储采集数据和截图
├── tests/           # 测试文件
├── tools/           # 工具脚本
├── start.bat        # Windows 启动脚本
├── start.sh         # Linux/Mac 启动脚本
└── package.json     # 项目配置文件
```

## 技术栈

- **前端**：HTML5、CSS3、JavaScript、Chart.js
- **后端**：Node.js、Express
- **存储**：文件系统
- **构建**：Node.js 脚本

## 常见问题

### 1. 书签工具点击后没有反应

- 检查浏览器是否允许书签中的 JavaScript 执行
- 确保服务器正在运行 (`http://localhost:3000` 可以访问)
- 尝试重新构建书签工具 (`npm run build:bookmarklet`)

### 2. 采集的数据没有显示在管理后台

- 检查网络连接是否正常
- 查看浏览器控制台是否有错误信息
- 检查服务器日志是否有错误信息

### 3. 截图功能不工作

- 检查浏览器是否允许截图权限
- 确保网页元素可见且未被遮挡
- 尝试刷新页面后重新采集

## 开发指南

### 构建书签工具

```bash
npm run build:bookmarklet
```

### 启动服务器

```bash
npm run start:server
```

### 运行测试

```bash
npm run test
```

### 清理存储

```bash
npm run clean
```

## 贡献

欢迎贡献代码、报告问题或提出建议！

## 许可证

本项目采用 MIT 许可证。
