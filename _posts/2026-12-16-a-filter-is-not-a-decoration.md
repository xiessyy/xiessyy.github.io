---
layout: post
title: "分类按钮不是装饰：给文章列表做筛选时的一点想法"
date: 2026-12-16
categories: [技术开发]
subcategory: 前端开发
tags: [JavaScript, Jekyll, 前端, 分类筛选]
---

文章分类最开始看起来很简单：放几个按钮，点一下就显示对应内容。真正写起来才发现，按钮能显示只是第一步。

分类、子分类、搜索框和文章列表其实是同一套筛选条件。只要其中一个状态没有同步，页面就会出现很奇怪的情况：按钮看起来选中了，文章却没变化；搜索有结果，切换分类后又像失灵了一样。

## 先把每篇文章的分类信息整理好

我的文章用 Jekyll 管理。主分类和子分类分别写在 front matter 里，例如：

```yaml
categories: [技术开发]
subcategory: 前端开发
tags: [JavaScript, Jekyll]
```

模板渲染时，把这些信息放到文章卡片的 data 属性上。前端筛选只读取这些已经生成在页面里的信息，不需要再请求接口。

## 筛选逻辑尽量只有一个入口

搜索、主分类、子分类不要各写一套互相打架的逻辑。更稳妥的做法是保存当前选中的条件，每次条件变化都调用同一个 render 函数，重新判断每篇文章是否显示。

伪代码其实很直白：

```js
function matches(post, filters) {
  const categoryOK =
    !filters.category || post.category === filters.category;
  const subcategoryOK =
    !filters.subcategory || post.subcategory === filters.subcategory;
  const queryOK =
    !filters.query || post.searchText.includes(filters.query);

  return categoryOK && subcategoryOK && queryOK;
}
```

这段代码不是完整插件，只是把判断关系写清楚。真正落地时还要处理大小写、空格、空结果提示，以及切换主分类时清空旧的子分类。

## 最后一定要点一遍

筛选功能最容易出现“看上去能用”的错觉。至少要试：全部分类、每个主分类、子分类、关键词搜索、搜索后切换分类、清空搜索、没有匹配结果。

一个按钮如果点了没有反馈，它就不是一个完成的功能。这个标准对我自己的站也一样。
