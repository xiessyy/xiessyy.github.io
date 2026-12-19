(() => {
  const $ = (id) => document.getElementById(id);
  const textInput = $("text-input");
  if (textInput) {
    const update = () => {
      const value = textInput.value;
      $("text-chars").textContent = value.length;
      $("text-no-space").textContent = value.replace(/\s/g, "").length;
      $("text-words").textContent = (value.trim().match(/[\p{L}\p{N}]+/gu) || []).length;
      $("text-lines").textContent = value ? value.split(/\r\n|\r|\n/).length : 0;
    };
    textInput.addEventListener("input", update);
    $("text-clear").addEventListener("click", () => { textInput.value = ""; update(); textInput.focus(); });
    update();
  }

  const jsonInput = $("json-input");
  if (jsonInput) {
    const status = $("json-status");
    const transform = (compact) => {
      try {
        const value = JSON.parse(jsonInput.value);
        jsonInput.value = JSON.stringify(value, null, compact ? 0 : 2);
        status.textContent = compact ? "✓ JSON 已压缩。" : "✓ JSON 格式正确，已美化。";
        status.dataset.state = "success";
      } catch (error) {
        status.textContent = "格式错误：" + error.message;
        status.dataset.state = "error";
      }
    };
    $("json-format").addEventListener("click", () => transform(false));
    $("json-minify").addEventListener("click", () => transform(true));
    $("json-copy").addEventListener("click", () => copyText(jsonInput.value, status));
  }

  const urlInput = $("url-input");
  if (urlInput) {
    const status = $("url-status");
    $("url-encode").addEventListener("click", () => { urlInput.value = encodeURIComponent(urlInput.value); status.textContent = "✓ 编码完成。"; });
    $("url-decode").addEventListener("click", () => {
      try { urlInput.value = decodeURIComponent(urlInput.value); status.textContent = "✓ 解码完成。"; }
      catch { status.textContent = "解码失败：请检查百分号编码是否完整。"; }
    });
    $("url-copy").addEventListener("click", () => copyText(urlInput.value, status));
  }

  const timestamp = $("timestamp-input");
  if (timestamp) {
    const status = $("timestamp-status");
    $("timestamp-to-date").addEventListener("click", () => {
      const raw = timestamp.value.trim();
      if (!/^-?\d+(\.\d+)?$/.test(raw)) { status.textContent = "请输入有效的数字时间戳。"; return; }
      const number = Number(raw);
      const date = new Date(Math.abs(number) < 1e11 ? number * 1000 : number);
      if (Number.isNaN(date.getTime())) { status.textContent = "时间戳超出可转换范围。"; return; }
      $("date-input").value = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      status.textContent = "转换成功：" + date.toLocaleString() + (Math.abs(number) < 1e11 ? "（按秒识别）" : "（按毫秒识别）");
    });
    $("timestamp-now").addEventListener("click", () => {
      timestamp.value = String(Math.floor(Date.now() / 1000));
      $("timestamp-to-date").click();
    });
    $("date-to-timestamp").addEventListener("click", () => {
      const value = $("date-input").value;
      if (!value) { status.textContent = "请先选择日期和时间。"; return; }
      const ms = new Date(value).getTime();
      if (!Number.isFinite(ms)) { status.textContent = "无法识别这个日期。"; return; }
      status.textContent = "秒：" + Math.floor(ms / 1000) + " · 毫秒：" + ms;
    });
  }

  async function copyText(value, status) {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = "✓ 已复制到剪贴板。";
    } catch {
      status.textContent = "复制失败，请检查浏览器剪贴板权限。";
    }
  }
})();
