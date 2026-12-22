(()=>{
const $=s=>document.querySelector(s),el=(tag,cls='',txt='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
const link=(url,text)=>{let a=el('a','',text);a.href=url;return a};
const nav=$('#main-nav'),about=[['/about/','关于我'],['/history/','建站日志'],['/statistics/','站点统计']],archives=[['/archives/','时间归档'],['/categories/','文章分类'],['/tags/','文章标签']];
const route=a=>a.pathname.replace(/\/?(index\.html)?$/,'');
let current;
function close(){if(current){current.b.setAttribute('aria-expanded','false');current.menu.hidden=true;current=null}}
if(nav){
 const links=[...nav.querySelectorAll('a.main-nav-link-wrap')],find=p=>links.find(a=>route(a)===p);
 for(const [key,items] of [['/archives',archives],['/about',about]]){
 const old=find(key);if(!old)continue;
 const b=el('button',old.className+' st-toggle');b.type='button';b.append(...old.childNodes);
 const ns='http://www.w3.org/2000/svg';
 const arrow=document.createElementNS(ns,'svg');
 arrow.setAttribute('viewBox','0 0 16 16');
 arrow.setAttribute('aria-hidden','true');
 arrow.setAttribute('class','st-chevron');
 const line=document.createElementNS(ns,'path');
 line.setAttribute('d','M3.5 6 8 10.5 12.5 6');
 arrow.append(line);
 b.append(arrow);
 b.setAttribute('aria-expanded','false');
 const menu=el('div','st-dropdown');menu.hidden=true;menu.id='st-'+key.slice(1);b.setAttribute('aria-controls',menu.id);
 items.forEach(i=>menu.append(link(...i)));document.body.append(menu);old.replaceWith(b);
 if(key==='/archives'){find('/categories')?.remove();find('/tags')?.remove()}
 if(key==='/about')nav.insertBefore(b,$('#main-nav-toggle'));
 function openMenu() {
   close();
   menu.hidden=false;
   current={b,menu};
   b.setAttribute('aria-expanded','true');
   const rect=b.getBoundingClientRect();
   const width=menu.offsetWidth;
   const center=rect.left+rect.width/2;
   const left=Math.max(8,Math.min(innerWidth-width-8,center-width/2));
   menu.style.left=left+'px';
   menu.style.top=(rect.bottom+9)+'px';
   menu.style.setProperty('--tip',(center-left)+'px');
 }
 b.onclick=()=>{
   if(current?.b===b){close();return}
   openMenu();
 };
 b.onkeydown=e=>{
   if(e.key==='Tab' && !e.shiftKey && current?.b===b){
     e.preventDefault();
     menu.firstElementChild.focus();
     return;
   }
   if(!['ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();
   if(current?.b!==b)openMenu();
   (e.key==='ArrowDown'?menu.firstElementChild:menu.lastElementChild).focus();
 };
 menu.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();
   const step=e.key==='ArrowDown'?1:-1;
   const index=[...menu.children].indexOf(document.activeElement);
   menu.children[(index+step+menu.children.length)%menu.children.length].focus();
 };
 }
 const album=find('/album'),friend=find('/friend'),resources=find('/resources');
 if(album&&friend&&resources){nav.insertBefore(album,friend);nav.insertBefore(resources,friend)}
 document.addEventListener('pointerdown',e=>{if(current&&!current.b.contains(e.target)&&!current.menu.contains(e.target))close()});
 document.addEventListener('focusin',e=>{if(current&&e.target!==current.b&&!current.menu.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){const b=current.b;close();b.focus()}});
 window.addEventListener('resize',close);window.addEventListener('scroll',close);
}
// Reuse the theme's links and labels, including custom menu entries.
const icons = {
  '': 'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
  '/archives': 'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
  '/categories': 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  '/tags': 'M3 3h9l9 9-9 9-9-9Z M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
  '/album': 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Z M3 17l5-5 4 4 4-5 5 5 M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  '/resources': 'M3 19V5h7l2 3h9v11Z M7 12h10 M7 15h6',
  '/friend': 'M9 15l6-6 M10 7l2-2a5 5 0 0 1 7 7l-2 2 M14 17l-2 2a5 5 0 0 1-7-7l2-2',
  '/history': 'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l4 2',
  '/statistics': 'M4 20h16 M6 16v-5 M12 16V4 M18 16V8',
  '/message': 'M5 4h14q2 0 2 2v10q0 2-2 2H11l-6 4v-4q-2 0-2-2V6q0-2 2-2Z M7 9h10 M7 13h6',
  '/about': 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21a8 6 0 0 1 16 0'
};
function menuIcon(key) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'st-icon');
  path.setAttribute('d', icons[key] || 'M12 3 21 12 12 21 3 12Z');
  svg.append(path);
  return svg;
}
const here = route(location);
function markCurrent(a) {
  const key = route(a);
  if (key === here || (key && here.startsWith(key + '/'))) {
    a.setAttribute('aria-current', key === here ? 'page' : 'location');
    return true;
  }
  return false;
}
function aboutGroup() {
  const group = el('details', 'st-about');
  const title = el('summary', '', '关于');
  title.prepend(menuIcon('/about'));
  group.append(title);
  for (const [url, label] of about) {
    const a = link(url, label);
    if (markCurrent(a)) group.open = true;
    group.append(a);
  }
  // Keep all three links reachable even if the summary is at the bottom.
  title.addEventListener('click', () => requestAnimationFrame(() => {
    if (!group.open) return;
    const drawer = group.closest('#mobile-nav');
    const overflow = group.getBoundingClientRect().bottom - drawer.getBoundingClientRect().bottom;
    if (overflow > 0) drawer.scrollTop += overflow + 72;
  }));
  return group;
}
document.querySelectorAll('.st-dropdown a').forEach(a=>{
  a.prepend(menuIcon(route(a)));
  markCurrent(a);
});
// Indicate the parent section without moving focus into its dropdown.
nav?.querySelectorAll('.main-nav-link-wrap').forEach(item => {
  if (item.matches('a')) {
    if (item.origin === location.origin) markCurrent(item);
  } else {
    const menu = document.getElementById(item.getAttribute('aria-controls'));
    if (menu?.querySelector('[aria-current]')) item.classList.add('st-current');
  }
});
const order = Object.keys(icons).filter(key => key !== '/message');
document.querySelectorAll('#mobile-nav .sidebar-menu, #sidebar .sidebar-menu').forEach(menu => {
  const mobile = !!menu.closest('#mobile-nav');
  const rows = [];
  for (const row of menu.querySelectorAll('.sidebar-menu-link-wrap')) {
    const a = row.querySelector('a[href]');
    if (!a) continue;
    const key = a.origin === location.origin ? route(a) : null;
    const index = order.indexOf(key);
    if (mobile && key === '/about') {
      row.remove();
      continue;
    }
    if (key !== null && markCurrent(a)) row.classList.add('link-active');
    if (!mobile && key === '/about' && document.querySelector('#st-about [aria-current]')) {
      row.classList.add('link-active');
    }
    if (mobile) row.prepend(menuIcon(key));
    if (key === '/album') row.classList.add('st-section');
    rows.push({row, index: index < 0 ? order.length : index});
  }
  rows.sort((a, b) => a.index - b.index);
  menu.append(...rows.map(item => item.row));
  if (mobile) {
    menu.append(aboutGroup());
  } else {
    // Keep the divider outside the button's hover transform.
    const album = menu.querySelector('.st-section');
    if (album) {
      const divider = el('div', 'st-menu-divider', '✦');
      divider.setAttribute('aria-hidden', 'true');
      album.before(divider);
    }
  }
});
const board=$('#st-board'),side=/^\/(index\.html)?$/.test(location.pathname)&&$('#sidebar .sidebar-wrapper');
if(!board&&!side)return;
const dateCN=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
const colors=['#7862bb','#ce86af','#549aa5','#dda756','#7286cc','#977da6'];
async function render(){
 const res=await fetch('/star-stats.json');if(!res.ok)throw Error();const s=await res.json();
 const today=dateCN(),days=Math.max(0,Math.round((Date.parse(today)-Date.parse(s.start))/86400000));
 const grid=el('div','st-metrics');
 function metric(k,v){let cell=el('div');cell.append(el('small','',k),el('strong','',v));grid.append(cell);return cell}
 if(board){board.replaceChildren();board.append(grid);metric('公开文章',s.dates.length);metric('相册照片',s.photos)}
 else {
   const card = el('section', 'st-mini');
   const historyLink = link('/history/', '');
   historyLink.className = 'st-mini-history';
   historyLink.setAttribute('aria-label','查看建站日志');
   historyLink.append(el('strong','','站点信息'),grid,el('span','','查看建站日志 →'));
   const statsLink = link('/statistics/', '详细统计 →');
   statsLink.className = 'st-mini-stats';
   card.append(historyLink,statsLink);
   side.after(card);
 }
 if(Number.isFinite(days))metric('已运行',days+' 天');
 metric('文章字数（约）',s.words.toLocaleString('zh-CN'));
 if(s.latest)metric('文章或日志更新',s.latest);
 for(const [id,label] of [['pv','累计访问量'],['uv','累计访客数']]){
 const source=$('#busuanzi_value_site_'+id);if(!source)continue;let cell;
 const update=()=>{let v=source.textContent.trim();if(/^[\d,]+$/.test(v)){cell??=metric(label,v);cell.lastChild.textContent=v}};
 new MutationObserver(update).observe(source,{childList:true,subtree:true,characterData:true});update()
 }
 if(!board)return;
 fetch('/resources/').then(r=>r.ok?r.text():'').then(t=>{const lib=new DOMParser().parseFromString(t,'text/html').querySelector('.resource-library');if(lib)metric('资料库文件',lib.querySelectorAll('.rl-card').length)}).catch(()=>{});
 const title=t=>board.append(el('h3','',t));
 const counts=Object.create(null);s.dates.forEach(d=>{counts[d]=(counts[d]||0)+1});
 title('每月发文 · 近 12 个月');
 const month=el('div','st-month'),start=new Date(today);
 const months=Array.from({length:12},(_,i)=>new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()-11+i,1)).toISOString().slice(0,7));
 const vals=months.map(m=>s.dates.filter(d=>d.startsWith(m)).length);
 months.forEach((m,i)=>{let col=el('div'),bar=el('i');bar.style.height=(2+vals[i]*78/Math.max(1,...vals))+'px';col.title=m+' · '+vals[i]+' 篇';col.append(el('small','',vals[i]),bar,el('small','',m.slice(-2)+'月'));month.append(col)});board.append(month);
 title('发文日历 · 近 365 天');
 const heat=el('div','st-heat'),wrap=el('div','st-scroll');wrap.append(heat);board.append(wrap);
 const info=el('small','','选择日期查看当天发文数');board.append(info);
 for(let i=364;i>=0;i--){const d=new Date(+start-i*86400000),key=d.toISOString().slice(0,10),n=counts[key]||0;
 let dot=el('button');dot.type='button';if(i===364)dot.style.gridRow=(d.getUTCDay()+6)%7+1;
 dot.title=key+' · '+n+' 篇';dot.setAttribute('aria-label',dot.title);dot.tabIndex=n?0:-1;
 if(n){dot.style.background=colors[0];dot.style.opacity=Math.min(1,.45+n*.2)}
 dot.onclick=dot.onfocus=()=>info.textContent=dot.title;heat.append(dot)}
 wrap.scrollLeft=wrap.scrollWidth;
 title('分类占比 · 按分类出现次数');
 const split=el('div','st-split'),legend=el('div','st-legend'),ring=el('div','st-ring'),total=Object.values(s.cats).reduce((a,b)=>a+b,0);let pct=0;
 const stops=Object.entries(s.cats).map(([k,n],i)=>{let prev=pct;pct+=100*n/total;let color=colors[i%colors.length],item=el('div','',k+' · '+n+' 篇 · '+(pct-prev).toFixed(1)+'%');item.style.borderLeft='4px solid '+color;legend.append(item);return color+' '+prev+'% '+pct+'%'});
 if(total){ring.style.background='conic-gradient('+stops.join(',')+')';split.append(ring,legend)}else split.textContent='暂无分类';board.append(split);
 title('常用标签');const cloud=el('div','st-cloud');for(const [k,n] of Object.entries(s.tags).sort((a,b)=>b[1]-a[1])){let tag=el('span','',k+' × '+n);tag.style.fontSize=Math.min(22,13+Math.sqrt(n)*2)+'px';cloud.append(tag)}
 if(!cloud.children.length)cloud.textContent='暂无标签';board.append(cloud);
}
render().catch(()=>{if(board)board.textContent='统计数据暂时无法读取，请稍后刷新。'});
})();
