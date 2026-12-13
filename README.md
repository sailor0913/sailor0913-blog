# Sailor · 沿途手记

一个用 Astro 和 Markdown / MDX 构建的静态个人博客，收录技术文章、自驾游记和微圈短记。

## 本地运行

```sh
npm ci
npm run dev
```

开发服务器默认使用 [localhost:4321](http://localhost:4321/)。用 `npm test` 构建并检查站内链接、锚点、标题层级、搜索索引及微圈关联。执行 `npm run preview` 可预览 `dist/` 中的生产版本。站点地址在 [astro.config.ts](astro.config.ts) 的 `site` 字段中配置。

## 发布文章

在 [src/content/blog](src/content/blog) 的主题目录下新增 `.md` 或 `.mdx` 文件。文章路径保留文件名和目录名的大小写，移动或重命名旧文会改变原有链接和 Giscus 评论对应的路径。

```yaml
---
title: 我的第一篇手记
pubDate: 2026-12-13
tags: ["随笔"]
description: "写一两句简短的导读。"
cover: /images/notes/desk.webp
---
```

只有 `title` 和 `pubDate` 必填。页面自动生成主标题，正文从二级标题开始即可。文章分类、标签和链接由 [journal.ts](src/lib/journal.ts) 汇总。搜索索引随构建生成，访客按 ⌘ K 或 Ctrl K 时才会加载。

## 旅行与微圈

- 游记沿用文章格式，在元数据里增加 `trip`。可以参照[青甘大环线](src/content/blog/生活/2024.8青甘大环线游记.mdx)。`art` 是日景，`night` 可选，`stops` 按实际行车顺序填写。正文二级标题会成为路线上的章节入口。
- [thoughts.json](src/content/microcircle/thoughts.json) 存放微圈。每条包含 `content` 和北京时间 `pubDate`，格式为 `YYYY-MM-DD HH:mm`。时间精确到分钟，用于生成短记的永久链接。
- 微圈可加 `article`，填写相对 `src/content/blog/` 的文章路径并去掉扩展名，例如 `AI/2025年末对AI的一些想法`。微圈和文章会互相链接。
- 旧游记的外部照片只在展开对应图组时加载。源站不可用时，读者仍能查看图注与原链接。若有原图，可将照片放入 `public/images/`，把游记中对应的 `src` 换成站内路径。

## 视觉资源

- [全局样式](src/styles/global.css) 定义纸色、墨色、强调色、字体和暗色主题。[阅读样式](src/styles/article.css) 负责正文、目录与代码块。
- [public/images](public/images) 下的 `journeys` 是两组日夜封面，`notes` 是文章插画，`plates` 是游记中的横幅插画。日夜封面使用同一构图，主体放在右侧，便于窄屏取景。
- [src/previews](src/previews) 中的 WebP 缩略图与原图保持相同的相对路径。缺少缩略图时，列表和邮票会自动使用原图。
- 标题使用本地 Fraunces 和 Noto Serif SC 字体子集。未收录的汉字会使用系统宋体或衬线字体。两份字体的 OFL 许可随[字体文件](public/fonts)保留。
