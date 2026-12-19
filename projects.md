---
layout: default
title: 项目
permalink: /projects/
description: 这里记录亲手搭建和维护的个人项目。
---
<section class="page-intro">
  <p class="eyebrow">THINGS I BUILT <span class="eyebrow-sep">/</span> PROJECTS</p>
  <h1>做过的东西<span class="heading-period">.</span></h1>
  <p class="page-lead">比起只停留在想法里，我更喜欢把东西做出来。这里记录目前维护的个人项目。</p>
</section>
<section class="project-detail-list">
  <article class="project-detail" id="personal-site">
    <div class="eyebrow">01 / WEB</div>
    <div><h2>个人网站</h2><p>这个网站本身。从 Jekyll 页面、样式和文章组织，到自定义域名、自动部署和搜索优化，都是持续迭代的一部分。它既是个人主页，也是公开的技术笔记。</p><div class="tech-tags"><span>Jekyll</span><span>HTML</span><span>CSS</span><span>Cloudflare Pages</span><span>GitHub</span></div><a class="inline-link" href="{{ '/' | relative_url }}">正在浏览的就是它 ↗</a></div>
  </article>
  <article class="project-detail" id="comment-system">
    <div class="eyebrow">02 / BACKEND</div>
    <div><h2>站内评论系统</h2><p>为博客单独搭建的评论服务。前端以嵌入式组件接入，后端由 Cloudflare Workers 提供 API，使用 D1 保存评论数据。系统支持昵称评论和管理员审核，并持续进行安全维护。</p><div class="tech-tags"><span>Cloudflare Workers</span><span>D1</span><span>JavaScript</span><span>REST API</span></div><a class="inline-link" href="{{ '/archive/' | relative_url }}">在文章下方参与讨论 ↗</a></div>
  </article>
</section>
