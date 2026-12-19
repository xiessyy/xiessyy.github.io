(() => {
  const form = document.getElementById("site-search");
  const input = document.getElementById("search-query");
  const output = document.getElementById("search-results");
  const status = document.getElementById("search-status");
  if (!form || !input || !output) return;

  let posts = [];
  let indexReady = false;
  let indexFailed = false;

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function renderMessage(message) {
    const hint = document.createElement("p");
    hint.className = "search-empty";
    hint.textContent = message;
    output.replaceChildren(hint);
  }

  function search() {
    const query = input.value.trim().toLocaleLowerCase();
    output.replaceChildren();

    if (!query) {
      renderMessage("输入一个关键词，看看能发现什么。");
      setStatus(indexReady ? "文章索引已就绪。" : "正在准备文章索引……");
      return;
    }
    if (!indexReady) {
      renderMessage(indexFailed ? "文章索引暂时不可用，请稍后重试。" : "正在读取文章索引，请稍等片刻。");
      return;
    }

    const terms = query.split(/\s+/).filter(Boolean);
    const matches = posts.map((post) => {
      const title = String(post.title || "");
      const content = String(post.content || "");
      const haystack = (title + " " + content).toLocaleLowerCase();
      const score = terms.reduce((sum, term) => sum + (title.toLocaleLowerCase().includes(term) ? 3 : haystack.includes(term) ? 1 : 0), 0);
      return { post, score };
    }).filter((item) => item.score === terms.length * 3 || item.score >= terms.length)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30);

    if (!matches.length) {
      renderMessage("没有找到相关内容。试试更短的关键词，或换个说法。");
      setStatus("没有找到匹配文章。");
      return;
    }

    matches.forEach(({ post }) => {
      const item = document.createElement("article");
      item.className = "search-result";
      const time = document.createElement("time");
      time.textContent = post.date || "";
      const link = document.createElement("a");
      link.href = post.url;
      link.textContent = post.title || "未命名文章";
      const excerpt = document.createElement("p");
      const plain = String(post.content || "").replace(/\s+/g, " ").trim();
      excerpt.textContent = plain.slice(0, 150) + (plain.length > 150 ? "…" : "");
      item.append(time, link, excerpt);
      output.append(item);
    });
    setStatus("找到 " + matches.length + " 篇相关内容。");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    search();
  });
  input.addEventListener("input", () => {
    if (indexReady) search();
  });

  fetch("/search.json", { headers: { Accept: "application/json" } })
    .then((response) => {
      if (!response.ok) throw new Error("Search index unavailable");
      return response.json();
    })
    .then((data) => {
      posts = Array.isArray(data) ? data : [];
      indexReady = true;
      setStatus("文章索引已就绪 · 共收录 " + posts.length + " 篇文章。");
      if (input.value.trim()) search();
    })
    .catch(() => {
      indexFailed = true;
      setStatus("暂时无法读取文章索引。");
      renderMessage("搜索索引加载失败，请稍后刷新页面再试。");
    });
})();
