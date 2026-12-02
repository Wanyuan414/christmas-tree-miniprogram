# 3D 圣诞树小程序

此工程含两个部分：

- `pages/tree/`：当前可在小程序中运行的原生 Canvas 照片树。
- `pages/original/`：加载已发布的原版 3D 网页；首页“原版 3D”按钮可进入。
- `h5/index.html`：原始 v17.6.5 交互网页。它使用 Three.js 和网页模块，不能直接当作 WXML 页面运行。

## 把原版网页接入小程序

微信小程序需要通过 `web-view` 加载已部署的 HTTPS 网页。`.github/workflows/deploy-original-h5.yml` 会把 `h5/` 目录发布到 GitHub Pages。为兼容 GitHub 文件接口的上传大小限制，公开仓库中的 `.github/source-parts/` 保存原版 HTML 的 Base64 分段；工作流会先自动还原为 `h5/index.html`。

原版网页已发布到 https://wanyuan414.github.io/christmas-tree-miniprogram/ 。小程序后台必须先在“开发管理 → 开发设置 → 业务域名”完成域名校验，手机端才能加载 `web-view`。GitHub Pages 的 `github.io` 域名能否通过你的账号校验，以微信后台实际提示为准；若后台不接受，需要改用你可验证的自有 HTTPS 域名。校验完成后，首页的“原版 3D”按钮会打开此网页。

## 微信开发者工具

- `project.config.json` 中已写入 AppID：`wx903345796e054a33`。
- 如果开发者工具仍显示 `touristappid`，请从使用真实 AppID 的项目记录重新打开工程。
- 本机预览的 `127.0.0.1` 地址不能用作手机小程序的网页地址。
