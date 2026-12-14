<h1 align="center">
  <img src="https://github.com/wadwaw7/image-compressor/actions/workflows/test.yml/badge.svg" alt="CI">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PRs">
</h1>

# 🚀 ImageCompressor — 在线图片/视频压缩工具

<p align="center">
  <b>图片/视频压缩 | 证件照换底色 | AI 去水印</b><br>
  浏览器本地处理 · 隐私安全 · 全平台
</p>

<p align="center">
  <a href="https://zaixianyasuo.cn"><b>🌐 zaixianyasuo.cn 在线体验</b></a> ·
  <a href="#-快速开始">快速开始</a> ·
  <a href="#-功能">功能</a> ·
  <a href="#-技术栈">技术栈</a> ·
  <a href="#-贡献">贡献</a>
</p>

---

## ✨ 功能

| 功能 | 说明 |
|------|------|
| **图片压缩** | JPG / PNG / WebP，智能质量调节，批量处理 |
| **视频压缩** | H.264 / H.265 / VP9 编码，CRF 控制 |
| **证件照换底色** | 一键换蓝底/红底/白底，预设尺寸 |
| **AI 去水印** | 智能框选修复，本地处理 |

> **开源版范围**：本仓库提供可独立运行的浏览器端图片压缩，以及供自托管的压缩后端。浏览器本地模式只处理图片，不需要账户或 API 密钥。线上服务的账号、托管队列、运营功能和部署配置不由本仓库提供。

## 📋 系统要求

- **Docker** 20.10+ 或 **Python** 3.10+
- 2GB+ 可用内存
- 推荐 Chrome / Edge / Firefox 最新版

## 🚀 快速开始

```bash
git clone https://github.com/wadwaw7/image-compressor.git
cd image-compressor/zaixianyasuo.cn
docker compose up -d
# http://localhost:8001
```

### 仅体验本地图片压缩

不需要启动 Docker、配置账户或连接线上服务。克隆仓库后，在仓库根目录运行：

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory zaixianyasuo.cn/public
```

打开 `http://127.0.0.1:8000`，选一张 JPG、PNG 或 WebP 图片，点「全部压缩」，然后下载结果。

维护者可运行 `node tests/local-image-queue.test.mjs`（Node.js 20+，无需安装依赖）。这个测试覆盖队列删除和压缩未完成时的删除，不会访问网络。

## 🛠 技术栈

| 层 | 技术 |
|---|------|
| 后端 | FastAPI + SQLAlchemy + Pillow + OpenCV |
| 前端 | Vanilla JS + CSS Custom Properties |
| 部署 | Docker + docker-compose |

## 📁 项目结构

```
├── zaixianyasuo.cn/
│   ├── app/backend/          # FastAPI 后端
│   │   ├── api/v1/           # API 路由
│   │   ├── core/             # 压缩引擎
│   │   ├── models/           # 数据模型
│   │   └── tests/            # 测试
│   ├── public/               # 前端页面
│   ├── Dockerfile
│   └── docker-compose.yml
├── LICENSE                   # MIT
├── CONTRIBUTING.md           # 贡献指南
└── CHANGELOG.md              # 更新日志
```

## 🤝 贡献

欢迎 Issue / PR！详见 [CONTRIBUTING.md](CONTRIBUTING.md)

## 📄 许可

MIT License © 2025 ImageCompressor

---

<p align="center">
  ⭐ 有帮助的话，给个 Star！<br>
  <a href="https://zaixianyasuo.cn">🔗 zaixianyasuo.cn 体验完整版</a>
</p>
