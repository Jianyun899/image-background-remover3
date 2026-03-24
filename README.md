# Image Background Remover

一键去除图片背景，免费、快速、隐私安全。

**Tech Stack:** Next.js + Tailwind CSS + Cloudflare Pages/Workers + Remove.bg API

## 快速开始

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local，填入你的 Remove.bg API Key

# 启动开发服务器
npm run dev
```

## 部署

### 前端 → Cloudflare Pages

```bash
# 构建
npm run build

# 部署到 Cloudflare Pages（连接 GitHub 仓库自动部署）
```

### 后端 → Cloudflare Workers

```bash
# 安装 wrangler
npm install -g wrangler

# 设置 API Key
wrangler secret put REMOVE_BG_API_KEY

# 部署 Worker
wrangler deploy
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `REMOVE_BG_API_KEY` | Remove.bg API Key，从 [remove.bg](https://www.remove.bg/api) 获取 |
| `NEXT_PUBLIC_WORKER_URL` | 生产环境 Cloudflare Worker URL（可选） |

## 功能

- 拖拽或点击上传图片（JPG/PNG/WebP，≤10MB）
- 自动去除背景
- 原图与结果对比预览
- 一键下载透明 PNG
- 图片不存储，全程内存处理
