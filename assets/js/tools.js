(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  const status=(el,text,state)=>{
    if(!el)return;
    el.textContent=text;
    if(state)el.dataset.state=state;
    else delete el.dataset.state;
  };
  const bind=(id,event,handler)=>{
    const el=$(id);
    if(el)el.addEventListener(event,handler);
    return el;
  };
  const safeRead=key=>{
    try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[];}catch{return[];}
  };
  const safeWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
  const rememberTool=id=>{
    if(!id)return;
    const recent=safeRead("xiessyy-tool-recent");
    safeWrite("xiessyy-tool-recent",[id,...recent.filter(x=>x!==id)].slice(0,8));
  };
  const copy=async(value,feedback)=>{
    try{
      if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);
      else throw new Error("clipboard unavailable");
      status(feedback,"✓ 已复制到剪贴板。","success");
    }catch{
      const field=document.createElement("textarea");
      field.value=value;field.setAttribute("readonly","");field.style.position="fixed";field.style.opacity="0";
      document.body.append(field);field.select();
      let ok=false;try{ok=document.execCommand("copy");}catch{}
      field.remove();
      status(feedback,ok?"✓ 已复制到剪贴板。":"复制失败，请手动选择内容复制。",ok?"success":"error");
    }
  };

  const detailCard=document.querySelector(".tool-detail-card[data-tool-id]");
  if(detailCard)rememberTool(detailCard.dataset.toolId);

  const textInput=$("text-input");
  if(textInput){
    const update=()=>{
      const value=textInput.value,chars=Array.from(value);
      const words=typeof Intl.Segmenter==="function"
        ?Array.from(new Intl.Segmenter(undefined,{granularity:"word"}).segment(value)).filter(x=>x.isWordLike).length
        :(value.trim().match(/[\p{L}\p{N}]+/gu)||[]).length;
      $("text-chars").textContent=chars.length;
      $("text-no-space").textContent=chars.filter(ch=>!/\s/u.test(ch)).length;
      $("text-words").textContent=words;
      $("text-lines").textContent=value?value.split(/\r\n|\r|\n/).length:0;
    };
    textInput.addEventListener("input",update);
    bind("text-clear","click",()=>{textInput.value="";update();textInput.focus();});
    update();
  }

  const jsonInput=$("json-input");
  if(jsonInput){
    const feedback=$("json-status");
    const transform=minify=>{
      if(!jsonInput.value.trim()){status(feedback,"请先输入 JSON 内容。","error");return;}
      try{
        jsonInput.value=JSON.stringify(JSON.parse(jsonInput.value),null,minify?0:2);
        status(feedback,minify?"✓ JSON 已压缩。":"✓ JSON 已格式化。","success");
      }catch(error){status(feedback,"JSON 格式错误："+error.message,"error");}
    };
    bind("json-format","click",()=>transform(false));
    bind("json-minify","click",()=>transform(true));
    bind("json-copy","click",()=>copy(jsonInput.value,feedback));
  }

  const urlInput=$("url-input");
  if(urlInput){
    const feedback=$("url-status");
    bind("url-encode","click",()=>{
      try{urlInput.value=encodeURIComponent(urlInput.value);status(feedback,"✓ 编码完成。","success");}
      catch(error){status(feedback,"编码失败："+error.message,"error");}
    });
    bind("url-decode","click",()=>{
      try{urlInput.value=decodeURIComponent(urlInput.value);status(feedback,"✓ 解码完成。","success");}
      catch{status(feedback,"解码失败：请检查百分号编码是否完整。","error");}
    });
    bind("url-copy","click",()=>copy(urlInput.value,feedback));
  }

  const timestampInput=$("timestamp-input");
  if(timestampInput){
    const feedback=$("timestamp-status");
    bind("timestamp-to-date","click",()=>{
      const raw=timestampInput.value.trim(),number=Number(raw);
      if(!raw||!Number.isFinite(number)){status(feedback,"请输入有效的秒或毫秒时间戳。","error");return;}
      const date=new Date(Math.abs(number)<1e11?number*1000:number);
      if(!Number.isFinite(date.getTime())){status(feedback,"时间戳超出可转换范围。","error");return;}
      $("date-input").value=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
      status(feedback,date.toLocaleString()+"（按当前设备时区）","success");
    });
    bind("timestamp-now","click",()=>{timestampInput.value=Math.floor(Date.now()/1000);$("timestamp-to-date").click();});
    bind("date-to-timestamp","click",()=>{
      const raw=$("date-input").value;
      if(!raw){status(feedback,"请先选择日期和时间。","error");return;}
      const milliseconds=new Date(raw).getTime();
      if(!Number.isFinite(milliseconds)){status(feedback,"日期时间无效，请重新选择。","error");return;}
      status(feedback,"秒："+Math.floor(milliseconds/1000)+" · 毫秒："+milliseconds,"success");
    });
  }

  const base64Input=$("base64-input");
  if(base64Input){
    const feedback=$("base64-status");
    bind("base64-encode","click",()=>{
      try{
        const bytes=new TextEncoder().encode(base64Input.value);let binary="";
        for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
        base64Input.value=btoa(binary);status(feedback,"✓ UTF-8 Base64 编码完成。","success");
      }catch(error){status(feedback,"编码失败："+error.message,"error");}
    });
    bind("base64-decode","click",()=>{
      try{
        const binary=atob(base64Input.value.replace(/\s+/g,""));
        const bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));
        base64Input.value=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
        status(feedback,"✓ UTF-8 解码完成。","success");
      }catch{status(feedback,"Base64 内容无效，或不是有效的 UTF-8 文本。","error");}
    });
    bind("base64-copy","click",()=>copy(base64Input.value,feedback));
  }

  const regexPattern=$("regex-pattern");
  if(regexPattern){
    const feedback=$("regex-status"),list=$("regex-matches");
    const run=()=>{
      list.replaceChildren();
      const pattern=regexPattern.value,sample=$("regex-text").value;
      if(!pattern||!sample){status(feedback,"输入正则表达式和测试文本后自动运行。");return;}
      try{
        const requested=$("regex-flags").value;
        const flags=[...new Set(requested.replace(/g/g,"").split(""))].join("")+"g";
        const expression=new RegExp(pattern,flags);
        let match,total=0;
        while((match=expression.exec(sample))&&total<200){
          const item=document.createElement("li"),matched=document.createElement("code"),position=document.createElement("span");
          matched.textContent=match[0]||"（空匹配）";position.textContent="位置 "+match.index;
          item.append(matched,position);list.append(item);total++;
          if(!match[0])expression.lastIndex++;
        }
        const capped=total===200&&expression.lastIndex<sample.length;
        status(feedback,"✓ 匹配 "+total+" 处"+(capped?"（结果最多显示 200 条）":""),"success");
      }catch(error){status(feedback,"正则表达式错误："+error.message,"error");}
    };
    [regexPattern,$("regex-flags"),$("regex-text")].forEach(el=>el&&el.addEventListener("input",run));
    run();
  }

  const colorInput=$("color-input");
  if(colorInput){
    const feedback=$("color-status"),picker=$("color-picker");
    const update=raw=>{
      const value=raw.trim();let r,g,b,match;
      if(/^#?[\da-f]{3}$/i.test(value)){
        const hex=value.replace("#","");[r,g,b]=[...hex].map(ch=>parseInt(ch+ch,16));
      }else if(/^#?[\da-f]{6}$/i.test(value)){
        const hex=value.replace("#","");r=parseInt(hex.slice(0,2),16);g=parseInt(hex.slice(2,4),16);b=parseInt(hex.slice(4,6),16);
      }else if((match=value.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i))){
        [r,g,b]=match.slice(1).map(Number);
        if([r,g,b].some(channel=>channel>255)){status(feedback,"RGB 每个通道的范围是 0–255。","error");return;}
      }else{status(feedback,"请输入 #RGB、#RRGGBB 或 rgb(r, g, b)。","error");return;}
      const hex="#"+[r,g,b].map(channel=>channel.toString(16).padStart(2,"0")).join("").toUpperCase();
      const red=r/255,green=g/255,blue=b/255,max=Math.max(red,green,blue),min=Math.min(red,green,blue),delta=max-min,light=(max+min)/2;
      let hue=0,saturation=0;
      if(delta){
        saturation=delta/(1-Math.abs(2*light-1));
        hue=(max===red?((green-blue)/delta)%6:max===green?(blue-red)/delta+2:(red-green)/delta+4)*60;
        if(hue<0)hue+=360;
      }
      $("color-hex").textContent=hex;$("color-rgb").textContent=r+", "+g+", "+b;
      $("color-hsl").textContent=Math.round(hue)+", "+Math.round(saturation*100)+"%, "+Math.round(light*100)+"%";
      $("color-swatch").style.backgroundColor=hex;picker.value=hex.toLowerCase();
      status(feedback,"✓ 颜色解析成功，点击色值可复制。","success");
    };
    colorInput.addEventListener("input",()=>update(colorInput.value));
    picker.addEventListener("input",()=>{colorInput.value=picker.value.toUpperCase();update(colorInput.value);});
    document.querySelectorAll("[data-copy-color]").forEach(button=>button.addEventListener("click",()=>copy($("color-"+button.dataset.copyColor).textContent,feedback)));
    update(colorInput.value);
  }

  const markdownInput=$("markdown-input");
  if(markdownInput){
    const preview=$("markdown-preview"),feedback=$("markdown-status");
    const escapeHTML=value=>value.replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
    const inline=value=>{
      const tokens=[];
      const token=html=>{const key="\u0000"+tokens.length+"\u0000";tokens.push(html);return key;};
      let text=value.replace(/\x60([^\x60]+)\x60/g,(_,code)=>token("<code>"+escapeHTML(code)+"</code>"));
      text=text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/gi,(_,label,url)=>{
        let safeURL="";
        try{const parsed=new URL(url,location.href);if(["http:","https:","mailto:"].includes(parsed.protocol))safeURL=escapeHTML(url);}catch{}
        return safeURL?token('<a href="'+safeURL+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(label)+'</a>'):escapeHTML(label);
      });
      text=escapeHTML(text).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/__(.+?)__/g,"<strong>$1</strong>")
        .replace(/~~(.+?)~~/g,"<del>$1</del>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/_(.+?)_/g,"<em>$1</em>");
      return text.replace(/\u0000(\d+)\u0000/g,(_,index)=>tokens[Number(index)]);
    };
    const render=()=>{
      const lines=markdownInput.value.replace(/\r\n?/g,"\n").split("\n"),output=[];
      let paragraph=[],listType="",quote=[],codeLines=null,codeLanguage="";
      const closeParagraph=()=>{if(paragraph.length){output.push("<p>"+paragraph.map(inline).join("<br>")+"</p>");paragraph=[];}};
      const closeList=()=>{if(listType){output.push("</"+listType+">");listType="";}};
      const closeQuote=()=>{if(quote.length){output.push("<blockquote><p>"+quote.map(inline).join("<br>")+"</p></blockquote>");quote=[];}};
      for(const line of lines){
        const fence=line.match(/^\s*\x60\x60\x60([\w-]*)\s*$/);
        if(codeLines!==null){
          if(fence){output.push("<pre><code"+(codeLanguage?' class="language-'+escapeHTML(codeLanguage)+'"':"")+">"+escapeHTML(codeLines.join("\n"))+"</code></pre>");codeLines=null;codeLanguage="";}
          else codeLines.push(line);
          continue;
        }
        if(fence){closeParagraph();closeList();closeQuote();codeLines=[];codeLanguage=fence[1]||"";continue;}
        if(!line.trim()){closeParagraph();closeList();closeQuote();continue;}
        const heading=line.match(/^(#{1,6})\s+(.+)$/);
        if(heading){closeParagraph();closeList();closeQuote();const level=heading[1].length;output.push("<h"+level+">"+inline(heading[2])+"</h"+level+">");continue;}
        if(/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)){closeParagraph();closeList();closeQuote();output.push("<hr>");continue;}
        const quoteLine=line.match(/^\s*>\s?(.*)$/);
        if(quoteLine){closeParagraph();closeList();quote.push(quoteLine[1]);continue;}else closeQuote();
        const unordered=line.match(/^\s*[-*+]\s+(.+)$/),ordered=line.match(/^\s*\d+[.)]\s+(.+)$/);
        if(unordered||ordered){
          closeParagraph();const nextType=unordered?"ul":"ol";if(listType&&listType!==nextType)closeList();
          if(!listType){listType=nextType;output.push("<"+listType+">");}
          output.push("<li>"+inline((unordered||ordered)[1])+"</li>");continue;
        }
        closeList();paragraph.push(line);
      }
      closeParagraph();closeList();closeQuote();
      if(codeLines!==null)output.push("<pre><code>"+escapeHTML(codeLines.join("\n"))+"</code></pre>");
      preview.innerHTML=output.join("")||'<p class="markdown-placeholder">预览会显示在这里。</p>';
    };
    markdownInput.addEventListener("input",render);
    bind("markdown-copy","click",()=>copy(markdownInput.value,feedback));
    bind("markdown-clear","click",()=>{markdownInput.value="";render();status(feedback,"已清空。","success");markdownInput.focus();});
    render();
  }

  const grid=$("tools-grid");
  if(grid){
    const toolbar=document.querySelector(".tools-toolbar"),cards=[...grid.querySelectorAll(".tool-directory-card[data-tool-id]")];
    const search=$("tools-search"),empty=$("tools-empty"),count=$("tools-result-count"),favoriteCount=$("tools-favorite-count");
    const aliases={regex:"regex-tester","regex-tester":"regex",color:"color-converter","color-converter":"color",markdown:"markdown-preview","markdown-preview":"markdown"};
    const canonical=id=>aliases[id]||id,known=new Set(cards.map(c=>c.dataset.toolId));
    let favorites=[...new Set(safeRead("xiessyy-tool-favorites").map(canonical).filter(id=>known.has(id)))];
    let recent=[...new Set(safeRead("xiessyy-tool-recent").map(canonical).filter(id=>known.has(id)))];
    let view="all",category="all";
    const render=()=>{
      const q=(search?.value||"").trim().toLocaleLowerCase();let shown=0;
      cards.forEach(card=>{
        const id=card.dataset.toolId,hay=(card.innerText+" "+(card.dataset.toolKeywords||"")).toLocaleLowerCase();
        const visible=(!q||hay.includes(q))&&(category==="all"||category===card.dataset.toolCategory)&&(view!=="favorites"||favorites.includes(id))&&(view!=="recent"||recent.includes(id));
        card.hidden=!visible;if(visible)shown++;
        const fav=card.querySelector(".tool-favorite");if(fav){const on=favorites.includes(id);fav.textContent=on?"★":"☆";fav.setAttribute("aria-pressed",String(on));fav.setAttribute("aria-label",on?"取消收藏":"收藏工具");}
      });
      if(empty)empty.hidden=shown!==0;if(count)count.textContent="显示 "+shown+" / "+cards.length+" 个工具";if(favoriteCount)favoriteCount.textContent=String(favorites.length);
    };
    toolbar?.addEventListener("click",event=>{
      const v=event.target.closest("button[data-tool-view]");
      if(v&&toolbar.contains(v)){event.preventDefault();view=v.dataset.toolView;toolbar.querySelectorAll("button[data-tool-view]").forEach(b=>b.setAttribute("aria-pressed",String(b===v)));render();return;}
      const c=event.target.closest(".tools-filters button[data-tool-category]");
      if(c&&toolbar.contains(c)){event.preventDefault();category=c.dataset.toolCategory;toolbar.querySelectorAll(".tools-filters button[data-tool-category]").forEach(b=>b.setAttribute("aria-pressed",String(b===c)));render();return;}
      const k=event.target.closest("button[data-tool-keyword]");
      if(k&&toolbar.contains(k)&&search){search.value=k.dataset.toolKeyword;render();search.focus();}
    });
    toolbar?.addEventListener("input",event=>{if(event.target===search)render();});
    grid.addEventListener("click",event=>{
      const fav=event.target.closest("button.tool-favorite");
      if(fav&&grid.contains(fav)){event.preventDefault();event.stopPropagation();const card=fav.closest(".tool-directory-card[data-tool-id]");if(!card)return;const id=card.dataset.toolId;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[id,...favorites];safeWrite("xiessyy-tool-favorites",favorites);render();return;}
      const card=event.target.closest(".tool-directory-card[data-tool-id]");if(card&&!event.target.closest("a,button")){const id=card.dataset.toolId;recent=[id,...recent.filter(x=>x!==id)].slice(0,8);safeWrite("xiessyy-tool-recent",recent);}
    });
    bind("tools-reset","click",()=>{if(search)search.value="";view="all";category="all";toolbar?.querySelectorAll("button[data-tool-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.toolView==="all")));toolbar?.querySelectorAll(".tools-filters button[data-tool-category]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.toolCategory==="all")));render();});
    document.addEventListener("keydown",event=>{const a=document.activeElement,typing=a&&(a.matches("input,textarea,select")||a.isContentEditable);if(event.key==="/"&&!typing&&!event.ctrlKey&&!event.metaKey&&!event.altKey){event.preventDefault();search?.focus();}});
    render();
  }
})();
