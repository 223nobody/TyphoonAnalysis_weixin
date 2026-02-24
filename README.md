# 台风分析系统 (Typhoon Analysis System)

基于 AI 的台风路径预测与分析平台 - 微信小程序端

## 项目简介

本项目是将原 [TyphoonAnalysis](https://github.com/223nobody/TyphoonAnalysis) React 前端迁移至 uni-app 框架，实现微信小程序端开发。系统提供台风数据查询、智能路径预测、卫星云图分析和 AI 助手等功能。

## 技术栈

- **前端框架**: uni-app (Vue 3 + Composition API)
- **状态管理**: Pinia
- **样式方案**: SCSS + 科技风液态玻璃设计
- **地图组件**: 
  - H5: Canvas 绘制
  - 微信小程序: 原生 `<map>` 组件
- **HTTP 请求**: uni.request

## 项目结构

```
TyphoonAnalysis1/
├── backend/              # Python 后端 (FastAPI)
│   └── ...
├── frontend/             # uni-app 前端
│   ├── src/
│   │   ├── components/   # 公共组件
│   │   ├── pages/        # 页面文件
│   │   │   ├── index/           # 首页 - 地图展示
│   │   │   ├── typhoon/         # 台风查询
│   │   │   ├── prediction/      # 智能预测
│   │   │   ├── analysis/        # 图像分析
│   │   │   ├── ai-agent/        # AI 助手
│   │   │   ├── user-center/     # 个人中心
│   │   │   ├── login/           # 登录
│   │   │   └── register/        # 注册
│   │   ├── services/     # API 服务层
│   │   ├── stores/       # Pinia 状态管理
│   │   ├── styles/       # 全局样式
│   │   └── utils/        # 工具函数
│   ├── static/           # 静态资源
│   ├── App.vue
│   ├── main.js
│   ├── manifest.json     # 应用配置
│   ├── pages.json        # 页面配置
│   └── package.json
└── README.md
```

## 功能模块

### 1. 首页 - 地图展示
- 台风路径可视化展示
- 支持历史路径和预测路径显示
- 台风列表侧边栏（可折叠）
- 筛选功能（年份、月份、关键词）

### 2. 台风查询
- 历史台风数据检索
- 多维度筛选（年份、月份、状态）
- 台风详细信息展示
- 收藏功能

### 3. 智能预测
- 四种预测模式：
  - 路径预测
  - 任意起点预测
  - 滚动预测
  - 虚拟观测预测
- 多模型选择（LSTM、Transformer、集成模型）
- 预测结果可视化

### 4. 图像分析
- 卫星云图上传分析
- 四种分析类型：
  - 台风检测
  - 强度估计
  - 路径预测
  - 云图分割
- 分析结果展示与导出

### 5. AI 助手
- 智能问答系统
- 支持多种大模型切换
- 深度思考模式
- 历史会话管理

### 6. 个人中心
- 用户信息管理
- 统计数据展示
- 系统设置（通知、深色模式）
- 缓存清理

## 快速开始

### 环境要求

- Node.js >= 16
- npm 或 yarn
- HBuilderX 或 VS Code + uni-app 插件

### 安装依赖

```bash
cd TyphoonAnalysis1/frontend
npm install
```

### 开发模式

#### H5 开发
```bash
npm run dev:h5
```
访问 http://localhost:5173/

#### 微信小程序开发
```bash
npm run dev:mp-weixin
```
使用微信开发者工具打开 `dist/dev/mp-weixin` 目录

### 生产构建

#### H5 构建
```bash
npm run build:h5
```

#### 微信小程序构建
```bash
npm run build:mp-weixin
```

## 设计规范

### 色彩方案
- **主色调**: 科技蓝 `#3B82F6`
- **背景色**: 深蓝 `#0F172A`
- **文字主色**: 白色 `#FFFFFF`
- **文字次色**: 灰蓝 `#94A3B8`

### UI 风格
- 科技风液态玻璃设计
- 毛玻璃效果 (backdrop-filter)
- 圆角卡片设计
- 蓝色发光边框

## API 接口

### 基础配置
- 基础 URL: 通过环境变量配置
- 请求超时: 10000ms
- 响应格式: JSON

### 主要接口

#### 用户相关
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `GET /api/auth/me` - 获取用户信息

#### 台风数据
- `GET /api/typhoons` - 获取台风列表
- `GET /api/typhoons/:id` - 获取台风详情
- `GET /api/typhoons/:id/path` - 获取台风路径

#### 预测分析
- `POST /api/prediction/path` - 路径预测
- `POST /api/analysis/image` - 图像分析

#### AI 助手
- `POST /api/ai/chat` - AI 对话
- `GET /api/ai/sessions` - 获取会话列表

## 迁移说明

本项目是从 React 前端迁移而来，主要变更：

1. **框架迁移**: React → Vue 3 (uni-app)
2. **状态管理**: Redux Toolkit → Pinia
3. **样式方案**: Styled Components → SCSS
4. **地图组件**: 高德地图 → uni-app 原生 map / Canvas
5. **路由**: React Router → uni-app 页面路由

## 注意事项

1. **H5 地图限制**: uni-app 的 `<map>` 组件在 H5 模式下不支持，使用 Canvas 绘制简易地图替代
2. **跨域问题**: H5 开发时需要配置代理或后端开启 CORS
3. **微信小程序**: 需要配置合法域名才能访问后端 API

## 浏览器/平台支持

- ✅ H5 (Chrome, Firefox, Safari, Edge)
- ✅ 微信小程序
- ⚠️ 支付宝小程序 (未测试)
- ⚠️ 百度小程序 (未测试)

## 开发团队

- **原项目**: [TyphoonAnalysis](https://github.com/223nobody/TyphoonAnalysis)
- **迁移开发**: AI Assistant

## 许可证

[MIT License](LICENSE)

## 更新日志

### v1.0.0 (2024-02)
- 完成从 React 到 uni-app 的迁移
- 实现所有核心功能模块
- 支持 H5 和微信小程序
- 科技风液态玻璃 UI 设计

## 联系方式

如有问题或建议，欢迎提交 Issue 或 Pull Request。

---

**免责声明**: 本系统提供的台风预测结果仅供参考，实际防灾决策请以官方气象部门发布的信息为准。
