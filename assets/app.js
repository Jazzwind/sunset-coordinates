'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const on=(el,fn)=>el.addEventListener('click',fn);
const text=(s,t)=>$(s).textContent=t;
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const record=window.MABUL;
function compass(){
 let ticks='';
 for(let i=0;i<120;i++){
   const r=i%15===0?89:i%5===0?97:102;
   ticks+='<path transform="rotate('+i*3+')" d="M0 -108V-'+r+'" stroke="'+(i%5?'#fff9':'#fffc')+'" stroke-width="'+(i%15===0?1.8:1)+'"/>';
 }
 $('#dial').innerHTML='<circle r="118" fill="none" stroke="#fff4" stroke-width=".8"/><circle r="76" stroke="#ffffff4f" fill="none" stroke-dasharray="1 5"/>'+ticks+
 '<g fill="currentColor" font-size="13" font-family="Consolas,monospace" text-anchor="middle"><text y="-131">N</text><text x="135" y="5">E</text><text y="141">S</text><text x="-135" y="5">W</text></g>'+
 '<g id="needle"><path d="M0 -96 10 0 0 -7 -10 0Z" fill="#ff793c"/><path d="M0 88 10 0 0 7 -10 0Z" fill="#fff9"/><path d="M0 -123v-11" stroke="#ff793c" stroke-width="3"/></g><circle r="4.5" fill="#fff"/>';
}
compass();
let nav=all('nav a'),tick=false;
function scrollUI(){
 tick=false;const y=window.scrollY;
 document.body.classList.toggle('scrolled',y>30);
 document.documentElement.style.setProperty('--progress',Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
 const section=nav.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.42).at(-1);
 nav.forEach(a=>a.classList.toggle('current',a===section));
}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(scrollUI)}},{passive:true});scrollUI();
const lenses=[
 [3398,2156,5.3,'最右侧的灯下，有一排圆筒，顶上有细小反光。把它们暂时当作潜水气瓶，去找带器材架和上下水平台的潜店。'],
 [2710,2062,3.7,'这一段有重复的斜撑和交叉栏杆。走廊贴着水面，把几栋房子连在一起。普通的独栋水屋很难解释这种排列。'],
 [2026,2061,3.95,'中间长屋的侧面可以数出四个窗格。搜索住客照片时，它们也是用来核查角度的线索。'],
 [1710,1925,1.34,'左边短，中间长，两个水平屋脊之间还留着一道缝。量出这四个端点，才有办法把照片和地图放到一起比较。']
];
let lensIndex=0;
function setLens(i){
 lensIndex=i;
 const [x,y,zoom,copy]=lenses[i],el=$('#lens'),w=el.clientWidth,h=el.clientHeight;
 const z=Math.max(zoom,1.55*h/w),sw=w*z,sh=sw*.75;
 const dx=Math.min(0,Math.max(w-sw,w/2-sw*x/3669)),dy=Math.min(0,Math.max(h-sh,h/2-sh*y/2752));
 $('#lens-image').style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+z+')';
 el.style.setProperty('--xx',(dx+x/3669*sw)/w*100+'%');el.style.setProperty('--yy',(dy+y/2752*sh)/h*100+'%');
 text('#lens-id','0'+(i+1)+'  /  04');text('#clue-text',copy);
 all('[data-clue]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
all('[data-clue]').forEach((b,i)=>on(b,()=>setLens(i)));
function light(){ $('#lens').classList.toggle('lit',$('#bright').checked) }
$('#bright').addEventListener('change',light);light();setLens(0);
new ResizeObserver(()=>setLens(lensIndex)).observe($('#lens'));
const mapURL='https://www.google.com/maps/@4.24914,118.63118,19z/data=!3m1!1e3';
const scenes=[
 ['island','全岛','找一座能从旁边拍的码头','先看岛的轮廓，再沿着海岸看哪几座栈桥彼此相邻。缩小看时，马布岛的大部分建筑似乎都挤在码头尽头，一度不够像。','I-025','https://www.google.com/maps/@4.24583,118.63111,17z/data=!3m1!1e3'],
 ['jetty','实景','拿木桩和栏杆做对照','SabahTravel 收录的 Borneo Divers 日间照片能看到交叉栏杆、桩基和贴近水面的台阶。拍摄角度不同，单靠这些特征还无法定位。','I-053','https://sabahtravel-assets.s3.amazonaws.com/images/20240322-gy3g2-jetty--5--jpg'],
 ['air','航拍','航拍里有一处对不上','从海面反看陆地，T 形平台后面确实还有长屋。连接它们的一段通道在这张航拍中露天，而题图像有连续顶棚。是否加盖，仍缺少证据。','I-061','https://sabahtravel-assets.s3.amazonaws.com/images/20250417-jxjop-bdmr-jettyaerial--1--jpg'],
 ['roof','屋脊','放大到能分辨屋脊','20 级卫星影像显出主平台和沿栈桥排列的长屋。记录两条屋脊的端点，另留主平台东段的屋脊，稍后用来检验。复核截图的视窗尺寸与当时不同。','I-112','https://www.google.com/maps/@4.2493653,118.6308102,20z/data=!3m1!1e3'],
 ['wide','双桥','向东寻找观察点','拍摄点必须能隔水看见这些长屋的侧面。画面右边红色屋顶的位置很合适，更东边还有独立标注的 SWV Dive Center。两座设施不能混为一处。','II-012',mapURL],
 ['label','图层','给屋顶让出位置','为画出交卷图，展开左下角的图层面板，找到“卫星”下方的“标签”。关闭商户标签后，屋顶和通道不再被名称遮住。','II-017',mapURL],
 ['coords','读数','在平台西沿右键读坐标','地图菜单第一行显示 4.248771, 118.632001，取五位小数后和首轮提交一致。这个读数验证图钉画在了当初选定的位置。','II-022',mapURL]
];
let sceneIndex=0;
function setScene(i){
 sceneIndex=(i+scenes.length)%scenes.length;
 const [file,caption,title,p,ref,url]=scenes[sceneIndex];
 $('#stage').src='evidence/review-'+file+'.jpg';$('#stage').alt=title;
 $('#stage-src').href=url;text('#stage-title',title);text('#stage-text',p);
 text('#stage-meta',ref+'　/　归档复现　·　'+(['air','jetty'].includes(file)?'SABAHTRAVEL':'GOOGLE MAPS'));
 all('#steps button').forEach((b,j)=>b.setAttribute('aria-current',j===sceneIndex));
 if(!reduced())$('#stage').animate([{opacity:.45},{opacity:1}],{duration:350});
}
scenes.forEach((s,i)=>{const b=node('button');b.append(node('em','','0'+(i+1)),s[1]);b.setAttribute('aria-label','第 '+(i+1)+' 幅 '+s[1]);on(b,()=>setScene(i));$('#steps').append(b)});setScene(0);
on($('#next'),()=>setScene(sceneIndex+1));on($('#prev'),()=>setScene(sceneIndex-1));
$('#atlas').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setScene(sceneIndex+(e.key==='ArrowLeft'?-1:1))}});
const ridge=[
 ['A　左侧短屋脊','靠岸一侧的短屋脊，在照片里宽约 376 像素。卫星图再往南还有一栋屋顶，落在估计视野外。','692 – 1068','684 – 1075'],
 ['B　中间长屋脊','背后是四扇窗。屋脊在照片里长约 640 像素，和 A 的间隔是 487 像素。这四个端点一起确定视角。','1555 – 2195','1542 – 2198'],
 ['C　右侧尖顶','沿着 T 形平台东段的屋脊看去，两端几乎重合。C 未参与 A、B 的拟合，单独拿来做检验。','3527','3580 – 3584']
];
function selectRoof(j){
 all('[data-r]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===j));
 all('[data-piece]').forEach(el=>el.classList.toggle('selected',+el.dataset.piece===j));
 ['#roof-title','#roof-body','#observed','#fitted'].forEach((s,k)=>text(s,ridge[j][k]+(k>1?' px':'')))
}
all('[data-r]').forEach(b=>on(b,()=>selectRoof(+b.dataset.r)));selectRoof(0);
const answer=$('#answer-reveal');
function reveal(fromLink=false){
 const state=answer.hidden||fromLink;answer.hidden=!state;$('#reveal').setAttribute('aria-expanded',state);
 $('#reveal').firstChild.nodeValue=state?'收起 GPS 对照 ':'揭晓原片 GPS ';
 if(state){
   answer.focus({preventScroll:true});answer.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
   if(!reduced()){let t0=performance.now();function count(t){let f=Math.min(1,Math.max(0,(t-t0-200)/900));text('#meters',(17.4411072*(1-(1-f)**4)).toFixed(2));if(f<1)requestAnimationFrame(count)} requestAnimationFrame(count)}
 }else $('#verdict').scrollIntoView({block:'start'});
}
on($('#reveal'),()=>reveal());
if(location.hash==='#answer-reveal')reveal(true);
function fit(i){
 const cx=1269.18+(1368.7032844013638-1269.18)*i;
 const cy=919.11+(856.9061854957937-919.11)*i;
 const ridge=[[160,809],[191,753],[204,683],[255,594],[390,439],[446,469]];
 const obs=[692,1068,1555,2195],x0=1834.5;
 const theta=ridge.map(([x,y])=>Math.atan2(x-cx,cy-y));
 const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
 const mu=mean(theta.slice(0,4)),t=theta.slice(0,4).map(v=>Math.tan(v-mu)),t0=mean(t),u0=mean(obs);
 const f=mean(t.map((v,j)=>(v-t0)*(obs[j]-u0)))/mean(t.map(v=>(v-t0)**2));
 const axis=mu+Math.atan((x0-u0+f*t0)/f),pr=theta.map(a=>x0+f*Math.tan(a-axis));
 const deg=180/Math.PI,heading=360+axis*deg;
 const rmse=Math.sqrt(mean(obs.map((x,j)=>(x-pr[j])**2)));
 return {heading,fov:2*Math.atan(x0/f)*deg,rmse,cx:(pr[4]+pr[5])/2-3527,width:Math.abs(pr[5]-pr[4]),c1:pr[4],c2:pr[5]};
}
function project(i){
 const p=fit(i),values=[p.heading.toFixed(2)+'° / '+p.fov.toFixed(2)+'°',p.rmse.toFixed(2)+' px',p.cx.toFixed(2)+' / '+p.width.toFixed(2)+' px',p.c1,p.c2];
 $('#position').value=Math.round(i*1000);
 const dist=(17.441107205*i).toFixed(2)+' m';text('#metre',dist);
 $('#position').setAttribute('aria-valuetext',dist);
 $('#axis').setAttribute('transform','translate('+(145+211*i)+' '+(170-131*i)+') rotate('+(p.heading-270)+')');
 const px=x=>40+(x-3490)*3.35;
 $('#projection').innerHTML='<svg viewBox="0 0 440 96" preserveAspectRatio="none" aria-label="C 屋脊投影与照片中的尖顶"><path d="M0 84 164 44 440 107" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M164 15V92" stroke="#fff6" stroke-dasharray="3 4"/><path d="M'+px(values[3])+' 56V22H'+px(values[4])+'V56" fill="none" stroke="#ff793c" stroke-width="2.5"/><circle cx="'+px(values[3])+'" cy="22" fill="#ff793c" r="5"/><circle cx="'+px(values[4])+'" cy="22" fill="#ff793c" r="5"/></svg>';
 ['#angles','#rms','#c-width'].forEach((s,j)=>text(s,values[j]));all('[data-mode]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
all('[data-mode]').forEach((b,i)=>on(b,()=>project(i)));
$('#position').addEventListener('input',e=>project(e.target.valueAsNumber/1000));project(0);
const lb=$('#lightbox'),archive=$('#archive'),entries=$('#entries'),q=$('#query'),kind=$('#kind');
function view(src,title){
 $('#light-content').classList.remove('zoom');$('#full').src=src;$('#full').alt=title;text('#caption',title);
 lb.showModal();$('#light-content').scrollTo(0,0);
}
function scale(){
 const e=$('#light-content'),active=e.classList.toggle('zoom');
 if(active)e.scrollTo((e.scrollWidth-e.clientWidth)/2,(e.scrollHeight-e.clientHeight)/2);
}
on($('#full'),scale);on($('#scale'),scale);all('[data-view]').forEach(b=>on(b,()=>view(b.dataset.view,b.dataset.title)));
on($('#stage-open'),()=>view($('#stage').getAttribute('src'),'归档复现 · '+scenes[sceneIndex][2]));
all('[data-dismiss]').forEach(b=>on(b,()=>b.closest('dialog').close()));
[lb,archive].forEach(el=>on(el,e=>{if(e.target===el&&e.clientX<el.getBoundingClientRect().left)el.close()}));
const logs=[...record.rounds,record.parallel.flatMap((branch,i)=>branch.log.map((v,j)=>({...v,key:'B'+(i+1)+'-'+String(j+1).padStart(3,'0'),branch:branch.name})))];
const raw=record.dialog;let category=0;
// Keep every quoted search term tied to its first-round log entry.
const eventNotes={
 'I-003':['沙巴','这一步启动了专门查沙巴码头的分支，早于主线第一条搜图记录。分支里的检索有自己的编号。'],
 'I-006':['brunei kampong ayer','第一条主线搜图记录从文莱甘榜亚逸入手。水上高脚屋、带顶的通道、栈桥和日落都出现在搜索词里。'],
 'I-007':['mabul',$('#audit-note').textContent],
 'I-010':['kelong restaurant','这时主线才转去查民丹岛、巴淡岛的水上餐厅。在此之前，马布岛和加雅岛都已出现在搜索词里。'],
 'I-018':['scuba junkie','搜了几座岛上的潜水中心后，我开始找 Scuba Junkie 栈桥的航拍图。这里还没有选定相机所在的码头。'],
 'I-020':['Borneo divers','这次查的是 Borneo Divers 的新码头、带顶通道和屋顶。两家潜店的名字都已有了，照片里到底拍到谁，还要另找证据。'],
 'I-021':['潜水气瓶','这是我第一次在进度里说出气瓶猜想。记录能告诉你我什么时候说了这句话，不能说明我最早什么时候注意到这些圆筒。'],
 'I-037':['有差别','即使已经搜到两家潜店，低倍卫星图仍然对不上。后面放大重看，才发现平台后方还藏着一排长屋。']
};
const moments=all('[data-moment]');
let eventIndex=moments.findIndex(b=>b.getAttribute('aria-pressed')==='true');
function showMoment(i){
 eventIndex=(i+moments.length)%moments.length;
 const key=moments[eventIndex].dataset.moment;
 const row=logs[0].find(item=>item.key===key);
 if(!row)return;
 const [needle,description]=eventNotes[key],source=$('#audit-key');
 const start=row.label.toLowerCase().indexOf(needle.toLowerCase());
 if(start<0)source.textContent=row.label;
 else source.replaceChildren(row.label.slice(0,start),node('mark','',row.label.slice(start,start+needle.length)),row.label.slice(start+needle.length));
 moments.forEach((button,j)=>button.setAttribute('aria-pressed',j===eventIndex));
 source.dataset.evidence=$('#audit-help').dataset.evidence=key;
 source.lang=row.cat==='搜图'?'en':'zh-Hans';
 text('#audit-index',String(eventIndex+1).padStart(2,'0')+' / '+String(moments.length).padStart(2,'0'));
 text('#audit-cat',key+'　/　'+row.cat);
 text('#audit-note',description);
 text('#audit-help','在档案中查看 '+key+' ↗');
}
moments.forEach((b,i)=>{
 on(b,()=>showMoment(i));
 b.addEventListener('keydown',e=>{
  const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:moments.length-1}[e.key];
  if(next===undefined)return;
  e.preventDefault();showMoment(next);moments[eventIndex].focus();
 });
});
on($('#audit-prev'),()=>showMoment(eventIndex-1));
on($('#audit-next'),()=>showMoment(eventIndex+1));
showMoment(eventIndex);
function addLink(url,txt){
 const el=node('a','',txt);el.href=url;el.target='_blank';el.rel='noreferrer';return el
}
function appendContent(el,str){
 const re=/(!?)\[([^\]]+)\]\(([^)]+)\)/g;
 let last=0;
 for(const m of str.matchAll(re)){
   el.append(str.slice(last,m.index).replace(/[*#\x60]/g,''));
   if(m[1]){const img=node('img');img.src=m[3];img.alt=m[2];img.loading='lazy';el.append(img)}
   else el.append(addLink(m[3],m[2]));
   last=m.index+m[0].length
 }
 el.append(str.slice(last).replace(/[*#\x60]/g,''))
}
function quotes(index){
 const titles=['01　拍摄者出题','02　第一轮交卷','03　拍摄者要求标图','04　第二轮交卷','05　拍摄者揭晓'];
 text('#count','按实验顺序整理，题面和交卷内容为摘要。');
 [raw.u[0],raw.a[0],raw.u[1],raw.a[1],raw.u[2]].forEach((str,j)=>{
   const details=node('details');details.open=index===j;const p=node('p');appendContent(p,str);details.append(node('summary','',titles[j]),p);entries.append(details)
 });
 if(index>0)requestAnimationFrame(()=>{entries.scrollTop=entries.children[index].offsetTop-entries.firstChild.offsetTop})
}
const files=[
 ['公开实验档案','Markdown · 含操作附录','README.md'],
 ['交卷原件 · 取景双图','可缩放独立页','sightlines.html'],
 ['交卷原件 · 卫星标注','PNG','evidence/mabul-satellite.png'],
 ['交卷原件 · 卫星底图','JPG','evidence/mabul-basemap.jpg'],
 ['交卷原件 · 地图图层','KML','evidence/mabul-satellite.kml'],
 ['两点坐标对照','KML','records/offset.kml'],
 ['偏差分解图','SVG','assets/offset.svg'],
 ['题图画面 · 不含 EXIF','JPG','assets/sunset.jpg'],
 ['拍摄日期与尺寸','属性截图 01','evidence/properties.png'],
 ['镜头与 GPS','属性截图 02','evidence/gps.png'],
 ['逐项核验与距离复算','JSON','records/verification.json'],
 ['证据校验值','SHA-256','records/checksums.txt'],
 ...scenes.map(s=>['归档复现 · '+s[2],s[4],'evidence/review-'+s[0]+'.jpg'])
];
function listed(){
 text('#count','公开版 · 含地图、定位数据和两张属性截图，不含相机原片。');
 for(const [t,k,u] of files){const a=addLink(u,'');a.className='file';if(/\.(md|kml|py|txt)$/.test(u))a.download='';a.append(node('span','',t),node('small','',k+' ↗'));entries.append(a)}
}
logs[5]=logs.slice(0,3).flat().filter(r=>r.cat==='搜索'||r.cat==='搜图');
function filterLog(){
 if(category===3||category===4)return;
 const val=q.value.toLowerCase().trim(),range=val.match(/^(i{1,2}|b[1-3])-(\d{3})\.\.\1-(\d{3})$/i);
 const matchLog=o=>{
  if(category===5&&val==='马布岛')return /mabul|马布岛|馬布島/i.test(o.label);
  if(range){
   const [group,n]=o.key.split('-');
   return group.toLowerCase()===range[1]&&Number(n)>=Number(range[2])&&Number(n)<=Number(range[3]);
  }
  return [o.key,o.branch,o.label,o.url,o.detail,o.cat].join(' ').toLowerCase().includes(val);
 };
 const selected=logs[category].filter(o=>(!kind.value||kind.value===o.cat||kind.value==='失败'&&!o.ok)&&matchLog(o));
 text('#count','显示 '+selected.length+' / '+logs[category].length+' 项　·　'+(category===5?(val==='马布岛'?'含 Mabul、马布岛、馬布島':'按主线、标图、并行分组，含重试'):'按操作顺序排列，含重试'));
 const frag=document.createDocumentFragment();
 for(const row of selected){
  const a=node('article');a.append(node('div','tag'+(row.ok?'':' fail'),[row.key,row.branch,row.cat,row.ok?'':'未成功'].filter(Boolean).join('　/　')));
  const parts=row.label.split(/(https?:\/\/[^\s]+)/g);
  for(const part of parts){if(/^https?:/.test(part)){a.append(addLink(part,part))}else a.append(part)}
  if(row.url)a.append(addLink(row.url,'原链接 ↗'));if(row.detail)a.append(node('code','',row.detail));frag.append(a)
 }
 if(!selected.length)frag.append(node('p','','没有符合条件的记录。请调整关键词或类别。'));
 entries.replaceChildren(frag);entries.scrollTop=0
}
function switchTab(i,idx=0){
 category=i;all('[data-log]').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));$('.filters').hidden=i===3||i===4;
 $('.archive-tabs').scrollLeft=i===5?$('.archive-tabs').scrollWidth:0;
 entries.replaceChildren();entries.scrollTop=0;q.value='';kind.replaceChildren(new Option('全部类别',''));
 if(i<3||i===5){for(const c of new Set(logs[i].map(o=>o.cat)))kind.add(new Option(c,c));if(logs[i].some(o=>!o.ok))kind.add(new Option('仅失败','失败'));filterLog()}
 else if(i===3)quotes(idx);else listed()
}
all('[data-log]').forEach((b,i)=>on(b,()=>switchTab(i)));q.addEventListener('input',filterLog);kind.addEventListener('change',filterLog);
function openLog(i=0,idx=0){archive.showModal();switchTab(i,idx)}
all('[data-query-set]').forEach(b=>on(b,()=>{openLog(5);q.value=b.dataset.querySet==='island'?'马布岛':'';filterLog()}));
all('[data-evidence]').forEach(b=>on(b,()=>{
 const reference=b.dataset.evidence;
 openLog(reference.startsWith('B')?2:0);
 if(reference==='failed')kind.value='失败';else q.value=reference;
 filterLog();
}));
all('[data-open]').forEach(b=>on(b,()=>openLog()));all('[data-quote]').forEach(b=>on(b,()=>openLog(3,+b.dataset.quote)));

const screening=$('#screening'),movie=$('#movie'),chapters=all('[data-seek]');
function startFilm(){movie.play().catch(()=>{/* Native controls remain available if autoplay is unavailable. */})}
on($('#play-film'),()=>{screening.showModal();startFilm()});
screening.addEventListener('close',()=>movie.pause());
on(screening,e=>{if(e.target!==screening)return;const r=screening.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)screening.close()});
chapters.forEach(b=>on(b,()=>{movie.currentTime=Number(b.dataset.seek);startFilm()}));
function chapterUI(){
 const current=chapters.filter(b=>+b.dataset.seek<=movie.currentTime+.002).at(-1);
 for(const b of chapters)b.setAttribute('aria-pressed',String(b===current))
}
movie.addEventListener('timeupdate',chapterUI);chapterUI();

