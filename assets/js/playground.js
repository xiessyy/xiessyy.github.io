(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Reflex test
  const reaction = $("#reaction-stage");
  if (reaction) {
    const message = $("#reaction-message");
    const hint = $("#reaction-hint");
    const result = $("#reaction-result");
    const bestLabel = $("#reaction-best");
    let state = "idle";
    let startedAt = 0;
    let timer = 0;
    let best = 0;
    try { best = Number(localStorage.getItem("xiessyy-reflex-best")) || 0; } catch {}
    const showBest = () => { bestLabel.textContent = best ? best + " ms" : "—"; };
    showBest();

    reaction.addEventListener("click", () => {
      if (state === "idle" || state === "result" || state === "early") {
        state = "waiting";
        reaction.dataset.state = state;
        message.textContent = "等绿色出现……";
        hint.textContent = "别急，稳住。";
        result.textContent = "—";
        timer = window.setTimeout(() => {
          state = "go";
          reaction.dataset.state = state;
          startedAt = performance.now();
          message.textContent = "现在！点击！";
          hint.textContent = "快！";
        }, 1300 + Math.random() * 2600);
      } else if (state === "waiting") {
        window.clearTimeout(timer);
        state = "early";
        reaction.dataset.state = state;
        message.textContent = "抢跑啦！";
        hint.textContent = "别着急，等绿色出现再点。";
        result.textContent = "抢跑";
      } else if (state === "go") {
        const ms = Math.round(performance.now() - startedAt);
        state = "result";
        reaction.dataset.state = state;
        message.textContent = ms + " ms";
        hint.textContent = ms < 220 ? "这手速有点东西！" : ms < 320 ? "不错，反应很快。" : "再试一次，刷新纪录。";
        result.textContent = ms + " ms";
        if (!best || ms < best) {
          best = ms;
          try { localStorage.setItem("xiessyy-reflex-best", String(best)); } catch {}
          showBest();
          hint.textContent = "新纪录！你今天状态不错。";
        }
      }
    });
    $("#reaction-reset")?.addEventListener("click", () => {
      best = 0;
      try { localStorage.removeItem("xiessyy-reflex-best"); } catch {}
      showBest();
      notify("反应力记录已重置。");
    });
  }

  // Simon-style memory sequence
  const memoryBoard = $("#memory-board");
  if (memoryBoard) {
    const pads = $$(".memory-pad", memoryBoard);
    const start = $("#memory-start");
    const status = $("#memory-status");
    const levelLabel = $("#memory-level");
    let sequence = [];
    let inputIndex = 0;
    let accepting = false;
    let level = 0;
    let playbackToken = 0;

    const sleep = (ms) => new Promise(resolve => window.setTimeout(resolve, ms));
    const flash = async (index, duration = 360) => {
      pads[index].classList.add("is-lit");
      await sleep(duration);
      pads[index].classList.remove("is-lit");
      await sleep(130);
    };
    async function playSequence() {
      accepting = false;
      const token = ++playbackToken;
      status.textContent = "看好顺序……";
      await sleep(450);
      for (const index of sequence) {
        if (token !== playbackToken) return;
        await flash(index, 390);
      }
      if (token !== playbackToken) return;
      accepting = true;
      inputIndex = 0;
      status.textContent = "轮到你了！";
    }
    function newRound() {
      sequence.push(Math.floor(Math.random() * pads.length));
      level = sequence.length;
      levelLabel.textContent = String(level);
      playSequence();
    }
    start.addEventListener("click", () => {
      playbackToken++;
      sequence = [];
      level = 0;
      levelLabel.textContent = "0";
      start.textContent = "重新开始 ↻";
      newRound();
    });
    pads.forEach((pad, index) => pad.addEventListener("click", async () => {
      if (!accepting) return;
      accepting = false;
      await flash(index, 180);
      if (sequence[inputIndex] !== index) {
        status.textContent = "差一点！你到达了第 " + level + " 关。";
        start.textContent = "再挑战一次 ↗";
        sequence = [];
        return;
      }
      inputIndex++;
      if (inputIndex === sequence.length) {
        status.textContent = "漂亮！下一关马上开始。";
        await sleep(450);
        newRound();
      } else {
        accepting = true;
        status.textContent = "正确，继续！";
      }
    }));
  }

  // Random palette
  const palette = $("#palette");
  if (palette) {
    const swatches = $$(".palette-swatch", palette);
    const randomColor = () => "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0").toUpperCase();
    function generatePalette() {
      swatches.forEach((swatch) => {
        const color = randomColor();
        // Inline !important prevents the site's neumorphic surface rules from masking the swatch.
        swatch.style.setProperty("background-color", color, "important");
        swatch.style.setProperty("background-image", "none", "important");
        $("span", swatch).textContent = color;
      });
    }
    // Populate visible colors immediately; don't leave the initial neutral placeholders.
    generatePalette();
    $("#palette-generate")?.addEventListener("click", generatePalette);
    swatches.forEach((swatch) => {
      const copy = async () => {
        const color = $("span", swatch).textContent;
        try {
          await navigator.clipboard.writeText(color);
          notify(color + " 已复制！");
        } catch {
          notify("复制不可用，请手动选择色值：" + color);
        }
      };
      swatch.addEventListener("click", copy);
      $("button", swatch).addEventListener("click", (event) => {
        event.stopPropagation();
        copy();
      });
    });
  }

  function notify(message) {
    const toast = $("#site-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.setTimeout(() => toast.classList.remove("is-visible"), 2100);
  }
})();
