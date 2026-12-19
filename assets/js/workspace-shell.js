(() => {
  const body=document.body;
  const toggle=document.querySelector('[data-sidebar-toggle]');
  const closeTargets=document.querySelectorAll('[data-sidebar-close]');
  const themeButton=document.querySelector('[data-theme-toggle]');
  const setSidebar=open=>{body.classList.toggle('sidebar-open',open);toggle?.setAttribute('aria-expanded',String(open));};
  toggle?.addEventListener('click',()=>setSidebar(!body.classList.contains('sidebar-open')));
  closeTargets.forEach(el=>el.addEventListener('click',()=>setSidebar(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setSidebar(false);});
  document.querySelectorAll('.workspace-nav a,.workspace-category-nav a').forEach(a=>a.addEventListener('click',()=>setSidebar(false)));
  const setTheme=theme=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('xiessyy-theme',theme);}catch{}};
  themeButton?.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  try{const saved=localStorage.getItem('xiessyy-theme');if(saved==='dark'||saved==='light')document.documentElement.dataset.theme=saved;}catch{}
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();location.href='/search/';}});
})();