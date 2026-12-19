(() => {
  const menu = document.getElementById("site-context-menu");
  const toast = document.getElementById("site-toast");
  const questButton = document.getElementById("quest-button");
  const questPrompt = document.getElementById("quest-prompt");
  const questCount = document.getElementById("quest-count");
  const questCard = document.querySelector(".quest-card");
  const tasks = [
    "把一个日常小麻烦，变成一个 20 分钟能完成的小工具。",
    "用三种完全不同的方式，重新设计一个你每天都会看到的按钮。",
    "找一个冷门的网页交互，拆开看看它为什么有趣。",
    "给自己的电脑桌面做一次减法：只留下真正需要的东西。",
    "用纯 CSS 做一个会让朋友忍不住多看一眼的小动画。",
    "把今天学到的一个知识点，解释到连十岁小孩都能听懂。",
    "做一个只有一个功能、但把这件事做到极致的小网页。",
    "去探索一个你从没点开过的浏览器开发者工具面板。",
    "把一个无聊的数据，变成一张有意思的小图表。",
    "给一个常用网站写下三条你会怎样改进它的建议。"
  ];
  let drawCount = 1;
  let toastTimer;
  let previousFocus = null;

  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2100);
  }

  function drawTask() {
    if (!questPrompt) {
      notify("去首页的 Side Quest 区域，抽一张随机任务吧！");
      return;
    }
    let next = Math.floor(Math.random() * tasks.length);
    if (tasks.length > 1 && questPrompt.dataset.taskIndex === String(next)) {
      next = (next + 1) % tasks.length;
    }
    questPrompt.dataset.taskIndex = String(next);
    drawCount += 1;
    if (questCount) questCount.textContent = "NO. " + String(drawCount).padStart(3, "0");
    if (questCard) {
      questCard.classList.add("is-shuffling");
      window.setTimeout(() => {
        questPrompt.textContent = tasks[next];
        questCard.classList.remove("is-shuffling");
      }, 130);
    } else {
      questPrompt.textContent = tasks[next];
    }
  }

  if (questButton) questButton.addEventListener("click", drawTask);

  function closeMenu(restoreFocus = false) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    if (restoreFocus && previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  function openMenu(x, y) {
    if (!menu) return;
    previousFocus = document.activeElement;
    menu.hidden = false;
    const rect = menu.getBoundingClientRect();
    const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
    const top = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
    menu.style.left = left + "px";
    menu.style.top = top + "px";
    const first = menu.querySelector('[role="menuitem"]');
    if (first) first.focus();
  }

  function isNativeContextTarget(target) {
    return Boolean(target.closest(
      "a, button, input, textarea, select, option, img, video, audio, iframe, pre, code, summary, [contenteditable='true'], [role='textbox'], .site-context-menu"
    ));
  }

  document.addEventListener("contextmenu", (event) => {
    if (isNativeContextTarget(event.target)) return;
    if (window.getSelection && String(window.getSelection()).trim()) return;
    event.preventDefault();
    openMenu(event.clientX, event.clientY);
  });

  document.addEventListener("pointerdown", (event) => {
    if (menu && !menu.hidden && !menu.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (!menu || menu.hidden) return;
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    const index = items.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      items[(index + delta + items.length) % items.length]?.focus();
    } else if (event.key === "Tab") {
      closeMenu();
    }
  });

  if (menu) menu.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    closeMenu();
    if (action === "back") {
      if (history.length > 1) history.back();
      else notify("已经在当前浏览会话的起点啦。");
    } else if (action === "reload") {
      window.location.reload();
    } else if (action === "top") {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    } else if (action === "copy") {
      try {
        await navigator.clipboard.writeText(window.location.href);
        notify("网址已复制，分享给朋友吧！");
      } catch {
        notify("浏览器暂不允许复制，请手动复制地址栏网址。");
      }
    } else if (action === "theme") {
      const root = document.documentElement;
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("xiessyy-theme", next); } catch {}
      notify(next === "dark" ? "切换到夜间模式。" : "切换到日间模式。");
    } else if (action === "surprise") {
      drawTask();
    } else if (action === "playground") {
      window.location.href = "/playground/";
    }
  });

  try {
    const savedTheme = localStorage.getItem("xiessyy-theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      document.documentElement.dataset.theme = savedTheme;
    }
  } catch {}
})();
