(() => {
  const article = document.getElementById("article-content");
  if (!article) return;
  const text = article.innerText || "";
  const count = (text.match(/[\p{L}\p{N}]+/gu) || []).length;
  const minutes = Math.max(1, Math.ceil(count / 350));
  const time = document.getElementById("article-reading-time");
  const words = document.getElementById("article-word-count");
  if (time) time.textContent = "约 " + minutes + " 分钟阅读";
  if (words) words.textContent = count.toLocaleString() + " 字词";

  const headings = Array.from(article.querySelectorAll("h2, h3"));
  const toc = document.getElementById("article-toc");
  const links = document.getElementById("article-toc-links");
  if (headings.length >= 2 && toc && links) {
    headings.forEach((heading, index) => {
      if (!heading.id) heading.id = "section-" + (index + 1);
      const link = document.createElement("a");
      link.href = "#" + heading.id;
      link.textContent = heading.textContent.trim();
      if (heading.tagName === "H3") link.className = "toc-sub";
      links.append(link);
    });
    toc.hidden = false;
  }

  const bar = document.getElementById("article-progress");
  let ticking = false;
  const update = () => {
    const rect = article.getBoundingClientRect();
    const total = article.scrollHeight - window.innerHeight;
    const passed = Math.max(0, Math.min(total, -rect.top + 120));
    if (bar) bar.style.width = (total > 0 ? passed / total * 100 : 0) + "%";
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
