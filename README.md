# 尼康云创色彩方案研究档案

完全本地开发的静态资料站，将尼康云创公开例图、创作者说明、网页参数与 NP3 文件解析结果放在同一页面。项目不依赖 NoCode、后端服务或远程图片。

## 本地运行

```bash
npm install
npm run dev
```

终端会显示本地访问地址。生产构建与预览：

```bash
npm run build
npm run preview
```

代码检查：

```bash
npm run lint
```

## 内容与功能

- 151 款色彩方案、74 位创作者与本地官方例图。
- 名称、作者、描述、别名和标签组合搜索。
- 创作动机、场景、饱和度/对比度、证据状态筛选和排序。
- 详情页展示作者说明、拍摄信息、公开参数、颜色混合器、颜色分级和色调曲线。
- 142 款已匹配 NP3 的方案提供 GitHub 源文件及下载链接。
- 公开网页参数与 NP3 解析值分别保留；不一致项明确标记，不互相覆盖。

## 图片规则与加载性能

首页卡片与详情页均使用统一的 1:1 正方形图框。图片通过 `object-fit: contain` 按长边完整适配，不裁切、不拉伸，空余区域使用 `#111` 深色背景。

首页卡片使用 `public/thumbs/` 中最长边 720px 的 WebP 缩略图，并采用懒加载与异步解码；详情页继续使用 `public/images/` 中的原始 JPG。

卡片图片通过共享的 IntersectionObserver 维护双阈值滑动窗口，观察固定不动的方形图框，不再叠加原生 lazy loading。进入视口上下 1400px 范围时提前加载，离开 2200px 范围后才在浏览器空闲时段回收，避免临界位置反复切换。回收时直接卸载远处 `<img>` 元素并保留固定观察容器，使浏览器可以回收页面持有的解码位图；重新接近视口时重新创建图片，避免反复切换 `src` 导致绘制状态异常。卡片 DOM、文字和不可压缩的正方形图框始终保留，图片绝对定位在图框内，因此资源切换不会改变卡片布局。浏览器 HTTP 缓存仍由浏览器自行管理。预生成的缩略图随仓库提交，正常构建不需要 Python。若更新了原始例图，可在安装 Pillow 后重新生成：

```bash
python3 scripts/generate_thumbnails.py
```

## GitHub Pages

线上地址：[https://aaronyfdesign.github.io/nikon-colorscheme-archive/](https://aaronyfdesign.github.io/nikon-colorscheme-archive/)

仓库使用 `.github/workflows/deploy.yml` 自动构建并部署。推送到 `main` 分支后，GitHub Actions 会依次执行依赖安装、代码检查、生产构建和 Pages 发布。生产构建使用 `/nikon-colorscheme-archive/` 作为资源基础路径。

`npm run build` 后，也可以将 `dist/` 整体发布到任意静态文件服务器。路由使用 HashRouter，不需要服务端重写规则。

## 资料来源与边界

- 例图、作者文字和网页参数来自[尼康云创中国站](https://imagingcloud.nikon.com.cn/)公开页面。
- NP3 文件来自 [shouryan01/Nikon-Recipes](https://github.com/shouryan01/Nikon-Recipes) 公开仓库。
- 本站为独立研究档案，不隶属于尼康。定性场景标签不是统一 RAW 条件下的实测结论。
