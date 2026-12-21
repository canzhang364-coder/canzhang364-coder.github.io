const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const day=d=>d?.clone?.().utcOffset(480).format('YYYY-MM-DD')||String(d||'').slice(0,10);
// A fresh URL for each changed asset, even when published under the same filename.
const assetUrl = path => {
 const bytes = require('node:fs').readFileSync(require('node:path').join(hexo.source_dir, path));
 const version = require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,12);
 return '/' + path + '?v=' + version;
};
hexo.extend.injector.register('head_end','<link rel="stylesheet" href="'+assetUrl('css/star-site.css')+'"><script defer src="'+assetUrl('js/star-site.js')+'"></script>');
hexo.extend.generator.register('star_site',function(locals){
 const data=hexo.locals.get('data'),history=data.site_history||{},events=[...(history.events||[])].sort((a,b)=>day(b.date).localeCompare(day(a.date)));
 const stats={start:day(history.start),photos:(data.album?.photos||[]).filter(i=>i.image).length,words:0,dates:[],cats:Object.create(null),tags:Object.create(null),latest:day(events[0]?.date)};
 locals.posts.each(post=>{
 if(post.published===false||post.hidden)return;
 const date=day(post.date);stats.dates.push(date);
 if(date>stats.latest)stats.latest=date;
 const plain=String(post.content||'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>|&\w+;/g,' ');
 stats.words+=(plain.match(/\p{Script=Han}|[\p{L}\p{N}]+/gu)||[]).reduce((n,w)=>n+(w.match(/\p{Script=Han}|[^\p{Script=Han}]+/gu)||[]).length,0);
 for(const [k,items] of [['cats',post.categories],['tags',post.tags]])items?.each(i=>{stats[k][i.name]=(stats[k][i.name]||0)+1});
 });
 const page=(slug,title,body)=>{const path=slug+'/index.html',date=new Date();return {path,layout:['page','post','index'],data:{title,slug,path,permalink:new URL('/'+slug+'/',hexo.config.url).href,layout:'page',__page:true,date,updated:date,lang:hexo.config.language,content:'<div class="st-page">'+body+'</div>',excerpt:'',comments:false,copyright:false,sponsor:false,outdated:false,toc:false,tags:[],categories:[]}}};
 const log=events.map(e=>'<li><time>'+esc(day(e.date))+'</time><b>'+esc(e.kind)+'</b><p>'+esc(e.note)+'</p></li>').join('');
 return [page('history','建站日志','<a href="/statistics/">查看站点统计 →</a><ol class="st-log">'+log+'</ol>'+(log?'':'暂无记录')),
 page('statistics','站点统计','<a href="/history/">查看建站日志 →</a><div id="st-board">正在读取统计…</div>'),
 {path:'star-stats.json',data:JSON.stringify(stats)}];
});
