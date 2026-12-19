(() => {
 const root=document.documentElement;
 const themeButton=document.querySelector('[data-theme-toggle]');
 const setTheme=theme=>{root.dataset.theme=theme;try{localStorage.setItem('xiessyy-theme',theme)}catch{};if(themeButton)themeButton.textContent=theme==='dark'?'☾':'☼';};
 try{const saved=localStorage.getItem('xiessyy-theme');if(saved==='dark'||saved==='light')root.dataset.theme=saved;}catch{}
 setTheme(root.dataset.theme==='dark'?'dark':'light');
 themeButton?.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark'));
 const greet=document.querySelector('[data-greeting]');
 const updateClock=()=>{
  const now=new Date(),h=now.getHours(),m=now.getMinutes(),s=now.getSeconds();
  if(greet)greet.textContent=h<6?'夜深了，欢迎来访。':h<11?'早上好，欢迎来访。':h<14?'中午好，欢迎来访。':h<18?'下午好，欢迎来访。':'晚上好，欢迎来访。';
  const set=(sel,deg)=>{const el=document.querySelector(sel);if(el)el.style.transform='rotate('+deg+'deg)'};
  set('[data-clock-hour]',(h%12)*30+m*.5);set('[data-clock-minute]',m*6+s*.1);set('[data-clock-second]',s*6);
  const digital=document.querySelector('[data-clock-digital]');if(digital)digital.textContent=[h,m,s].map(v=>String(v).padStart(2,'0')).join(':');
 };
 updateClock();window.setInterval(updateClock,1000);
 const tabs=document.querySelector('.mimic-tabs');
 if(tabs){
  const buttons=[...tabs.querySelectorAll('[data-home-tab]')],panels=[...document.querySelectorAll('[data-home-panel]')];
  const activate=(name,index)=>{tabs.dataset.active=String(index);buttons.forEach((b,i)=>{const active=i===index;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1});panels.forEach(p=>p.hidden=p.dataset.homePanel!==name)};
  buttons.forEach((b,i)=>{b.addEventListener('click',()=>activate(b.dataset.homeTab,i));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[n].focus();activate(buttons[n].dataset.homeTab,n)}})});
  activate('about',0);
 }
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();location.href='/search/'}});
})();