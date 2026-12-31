# 游弋集

一本可以游动的热带鱼手绘图鉴。使用原生 HTML、CSS 和 JavaScript，配有油画棒风格插画。

## 本地运行

需要 Node.js 20 或更新版本。无需安装第三方依赖。

```bash
npm start
```

打开 http://localhost:3000 。可通过 PORT 环境变量修改端口。

## 功能

- 游弋首页中每条鱼独立游动，光标悬停时停住，点击打开图鉴。顶部按钮可暂停全部游动。
- 鱼类图鉴使用独立透明插画与观察笔记，支持按名称、拉丁学名或关键词搜索。
- 收藏保存在当前浏览器的 localStorage 中。
- 支持手机布局、键盘操作和减少动态效果的系统偏好。

插画经过艺术化处理，物种资料用于入门欣赏。

## Render 静态站部署

将项目推送至 GitHub 后，在 Render 创建 Static Site，选择该仓库及主分支。

| 设置 | 值 |
| --- | --- |
| Build Command | `npm run build` |
| Publish Directory | `dist` |
| 环境变量 | 无 |

构建会将 public 目录复制到 dist。站点使用 URL hash 切换页面，无需配置服务端路由。启用自动部署后，推送主分支即可更新网站。

## 文件

- `public/index.html` 页面结构
- `public/style.css` 响应式样式和动效
- `public/app.js` 图鉴、导航和收藏逻辑
- `public/art/` 插画资源
- `build.js` 静态构建脚本
- `server.js` 本地预览服务
