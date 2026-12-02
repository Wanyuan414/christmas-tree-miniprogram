# 3D 圣诞树小程序

此工程含两个部分：

- `pages/tree/`：当前可在小程序中运行的原生 Canvas 照片树。
- `h5/index.html`：原始 v17.6.5 交互网页。它使用 Three.js 和网页模块，不能直接当作 WXML 页面运行。

## 把原版网页接入小程序

微信小程序需要通过 `web-view` 加载已部署的 HTTPS 网页。`.github/workflows/deploy-original-h5.yml` 会把 `h5/` 目录发布到 GitHub Pages。为兼容 GitHub 文件接口的上传大小限制，公开仓库中的 `.github/source-parts/` 保存原版 HTML 的 Base64 分段；工作流会先自动还原为 `h5/index.html`。

发布后还需在小程序后台的“开发管理 → 开发设置 → 业务域名”中完成域名配置。之后把 Pages 地址接入一个小程序 `web-view` 页面即可。当前工程的网页源码已备好，但由于还没有可用的托管地址和域名配置，主页面暂时仍是原生 Canvas 版本。

## 微信开发者工具

- `project.config.json` 中已写入 AppID：`wx903345796e054a33`。
- 如果开发者工具仍显示 `touristappid`，请从使用真实 AppID 的项目记录重新打开工程。
- 本机预览的 `127.0.0.1` 地址不能用作手机小程序的网页地址。

