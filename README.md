# 中国招标信息爬虫系统

一个基于 Node.js 和 Playwright 的中国政府采购招标信息爬取工具，用于从中国招标网（www.chinabidding.cn）自动提取结构化的招标公告信息。

## 功能特性

- 🔍 **智能搜索** - 根据关键词搜索招标信息
- 📊 **结构化数据提取** - 自动提取采购人、中标供应商、合同金额等关键信息
- 🖼️ **结果截图** - 自动保存搜索结果页面截图
- 🌐 **Web 界面** - 提供现代化的用户界面
- 🔌 **REST API** - 提供 API 接口供程序化调用
- 📱 **响应式设计** - 支持暗色/亮色主题切换

## 技术栈

### 后端
- **Node.js** - JavaScript 运行环境（建议 v24.11.1+）
- **Express** (v5.2.1) - Web 框架
- **Playwright** (v1.57.0) - 浏览器自动化
- **Body-parser** (v2.2.2) - 请求解析中间件

### 前端
- **原生 HTML/CSS/JavaScript** - 无框架依赖
- **Inter 字体** - 现代化字体

## 项目结构

```
WebScrap_test/
├── package.json                              # 依赖配置
├── server_improved.js                        # Express 主服务器
├── search_china_bidding_improved.js          # 爬虫核心逻辑
├── public/
│   ├── index_improved.html                   # Web 前端界面
│   └── screenshots/                          # 截图保存目录
└── README.md                                 # 项目说明文档
```

## 安装步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd WebScrap_test
```

### 2. 安装依赖

```bash
npm install
```

### 3. 安装 Playwright 浏览器

```bash
npx playwright install chromium
```

## 使用方法

### 启动服务器

```bash
node server_improved.js
```

服务器将在 `http://localhost:3000` 启动

### 访问 Web 界面

在浏览器中打开：
```
http://localhost:3000/index_improved.html
```

### API 接口

#### 搜索接口

**请求：**
```http
POST /api/search
Content-Type: application/json

{
  "keywords": "服务器"
}
```

**响应：**
```json
{
  "success": true,
  "keywords": "服务器",
  "items": [
    {
      "type": "中标公告",
      "title": "某单位服务器采购项目中标公告",
      "link": "https://www.chinabidding.cn/...",
      "region": "北京",
      "publishDate": "2025-01-15",
      "detailInfo": {
        "purchaser": "某单位",
        "supplier": "某某科技有限公司",
        "amount": "500万元",
        "contractDate": "2025-01-10"
      }
    }
  ],
  "totalCount": 10,
  "screenshotPath": "/screenshots/screenshot_1737457200000.png"
}
```

#### 健康检查接口

```http
GET /api/health
```

**响应：**
```json
{
  "status": "ok",
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

## 数据提取字段

爬虫会自动提取以下信息：

| 字段 | 说明 |
|------|------|
| `type` | 公告类型（中标公告、招标公告等） |
| `title` | 公告标题 |
| `link` | 详细信息链接 |
| `region` | 地区 |
| `publishDate` | 发布日期 |
| `purchaser` | 采购人名称 |
| `supplier` | 中标供应商 |
| `amount` | 合同金额 |
| `contractDate` | 合同签署时间 |

## 使用场景

- 📈 **市场研究** - 发现政府和企业的采购机会
- 🎯 **竞争分析** - 跟踪竞争对手的投标活动
- 🤝 **业务拓展** - 寻找潜在合作伙伴和客户
- ✅ **合规监控** - 了解行业招标趋势

## 配置说明

### 修改端口

在 `server_improved.js` 中修改：
```javascript
const PORT = 3000; // 改为你想要的端口号
```

### 截图保存路径

截图默认保存在 `public/screenshots/` 目录下，文件名格式为：
```
screenshot_<timestamp>.png
```

## 注意事项

⚠️ **使用须知：**

1. 请遵守目标网站的 `robots.txt` 和使用条款
2. 建议在搜索之间添加适当的延迟，避免对服务器造成过大压力
3. 本工具仅供学习和研究使用
4. 请合理使用爬虫技术，不得用于非法用途

## 依赖版本

```json
{
  "dependencies": {
    "body-parser": "^2.2.2",
    "express": "^5.2.1",
    "playwright": "^1.57.0"
  }
}
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 GitHub Issue
- 发送邮件至项目维护者

---

**最后更新：** 2025-01-21
