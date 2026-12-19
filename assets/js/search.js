(() => {
  const form = document.getElementById("site-search");
  const input = document.getElementById("search-query");
  const output = document.getElementById("search-results");
  if (!form || !input || !output) return;
  let posts = [];
  fetch("/search.json")
    .then((response) => {
      if (!response.ok) throw new Error("Search index unavailable");
      return response.json();
    })
    .then((data) => { posts = data; })
    .catch(() => {
      output.textContent = "暂时无法读取搜索索引，请稍后再试。";
    });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim().toLocaleLowerCase();
    output.replaceChildren();
    if (!query) {
      const hint = document.createElement("p");
      hint.className = "search-empty";
      hint.textContent = "先输入一个关键词。";
      output.append(hint);
      return;
    }
    const matches = posts.filter((post) =>
      (post.title + " " + post.content).toLocaleLowerCase().includes(query)
    ).slice(0, 30);
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "没有找到相关内容。换个关键词试试。";
      output.append(empty);
      return;
    }
    matches.forEach((post) => {
      const item = document.createElement("article");
      item.className = "search-result";
      const time = document.createElement("time");
      time.textContent = post.date;
      const link = document.createElement("a");
      link.href = post.url;
      link.textContent = post.title;
      const excerpt = document.createElement("p");
      excerpt.textContent = post.content.slice(0, 150) + (post.content.length > 150 ? "…" : "");
      item.append(time, link, excerpt);
      output.append(item);
    });
  });
})();
