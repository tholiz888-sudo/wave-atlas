const $=id=>document.getElementById(id),el=(tag,t='',fn)=>{let e=document.createElement(tag);e.textContent=t;if(fn)e.onclick=fn;return e},names=['电视','广播','实景'],icons=['monitor','radio','video'],zh=new Intl.DisplayNames('zh',{type:'region'}),en=new Intl.DisplayNames('en',{type:'region'}),region=c=>zh.of(c)||c,flag=c=>String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))
let m=0,data,groups,selected='',fav=new Set(JSON.parse(localStorage.wave||'[]')),hls,current,view,lon=95,lat=29,z=1,world,hover
function closeMenus(){menu.hidden=modes.hidden=true}
function popup(n){let v=n.hidden;closeMenus();n.hidden=!v}
document.addEventListener('click',e=>{if(!e.target.closest('header,nav'))closeMenus()})
names.forEach((n,i)=>{let b=el('button',n,()=>home(i));b.prepend(Object.assign(new Image(),{src:icons[i]+'.svg'}));modes.append(b)})
function home(i=m){stopPlay();m=i;data=media[i];groups=d3.group(data,d=>d[0]);mode.innerHTML='<img src="'+icons[i]+'.svg"><span>'+names[i]+'</span>⌄';show('home')}
function clock(){if($('time'))$('time').textContent=new Date().toLocaleTimeString('zh',{hour:'2-digit',minute:'2-digit'})}setInterval(clock,10000)
function row(t,f,label){let a=el('article'),b=el('button',t,f);a.append(b);if(label)a.append(el('small',label));list.append(a);return a}
const cats={news:'新闻',general:'综合',music:'音乐',sports:'体育',entertainment:'娱乐',movies:'电影',kids:'儿童',documentary:'纪录片',education:'教育',culture:'文化',religious:'宗教',legislative:'议会',series:'电视剧',lifestyle:'生活',shop:'购物',animation:'动画',comedy:'喜剧',business:'财经',travel:'旅游',classic:'经典',outdoor:'户外',family:'家庭',cooking:'美食',science:'科学',auto:'汽车',public:'公共',relax:'放松',weather:'天气',interactive:'互动'}
const category=d=>cats[d[3]]||d[3], youtube=d=>/^[a-zA-Z0-9_-]{11}$/.test(d[2])
let recentList=JSON.parse(localStorage.waveRecent||'[]'),shown=[],queue=[]
function toggleFav(d){
 const u=d[2];fav.has(u)?fav.delete(u):fav.add(u);localStorage.wave=JSON.stringify([...fav]);syncFav()
 if(view==='fav')show('fav')
}
function syncFav(){
 for(let b of list.querySelectorAll('.star'))b.textContent=fav.has(b.url)?'★':'☆'
 saveBtn.textContent=current&&fav.has(current[2])?'★ 已收藏':'☆ 收藏'
}
saveBtn.onclick=()=>toggleFav(current)
function channels(arr){
 shown=arr;list.replaceChildren();list.scrollTop=0
 if(!arr.length)list.append(el('p',view==='recent'?'还没有播放记录':view==='fav'?'点击频道旁的星号即可收藏':'没有找到匹配的内容'))
 let i=0
 function batch(){
  for(let end=Math.min(arr.length,i+100);i<end;i++){
   let d=arr[i],a=row(flag(d[0])+'  '+d[1],()=>{queue=arr;play(d)})
   a.firstChild.append(el('small',[region(d[0]),category(d),youtube(d)?'YouTube':m===2?'外部网站':'',d[4]].filter(Boolean).join(' · ')))
   let b=el('button',fav.has(d[2])?'★':'☆',()=>toggleFav(d));b.className='star';b.url=d[2];b.title='收藏';a.append(b)
  }
  if(i<arr.length){let more=el('button','加载更多（'+i+' / '+arr.length+'）',()=>{more.remove();batch()});more.className='more';list.append(more)}
 }
 batch()
}
function step(n){if(queue.length)play(queue[(queue.indexOf(current)+n+queue.length)%queue.length])}
function show(v,c=''){
 closeMenus();view=v;selected=v==='country'?c:'';list.replaceChildren();list.scrollTop=0;bar.replaceChildren()
 ;[...tabs.children].forEach((b,i)=>b.classList.toggle('active',i===['home','cats','fav','recent'].indexOf(({country:'home',category:'cats'})[v]||v)))
 if(v==='home'){bar.innerHTML='<strong>'+names[m]+' · '+groups.size+' 个地区 · '+data.length+' 项</strong><time id="time"></time>';clock();for(let [k,a] of [...groups].sort((a,b)=>en.of(a[0]).localeCompare(en.of(b[0]))))row(flag(k)+'　'+region(k),()=>choose(k),a.length)}
 else{bar.append(el('button','←',()=>show(v==='category'?'cats':'home')))
 if(v==='search'){let q=el('input');q.placeholder='搜索地区、名称或分类';q.type='search';bar.append(q);q.oninput=()=>{let words=q.value.toLowerCase().trim().split(/\s+/);channels(data.filter(d=>{let s=[region(d[0]),en.of(d[0]),d[1],category(d),d[3],youtube(d)?'youtube':''].join(' ').toLowerCase();return words.every(w=>s.includes(w))}))};q.focus();channels(data)}
 else if(v==='about'){bar.append('关于环球视听');list.innerHTML='<p>拖动地球旋转，滚轮缩放，点击亮点选择地区。收藏和最近播放保存在本浏览器。<br><br>电视目录来自 <a href="https://iptv-org.github.io/">IPTV-org</a>，广播来自 <a href="https://www.radio-browser.info/">Radio Browser</a>。实景和视频由各频道提供，部分需访问 YouTube。分时播出的频道可能暂时离线。<br><a href="licenses.txt">开源许可</a></p>'}
 else if(v==='cats'){bar.append(names[m]+'分类');for(let [k,a] of d3.group(data,category))row(k,()=>show('category',k),a.length)}
 else if(v==='category'){bar.append(c);channels(data.filter(d=>category(d)===c))}
 else if(v==='recent'){bar.append('最近播放',el('button','清空',()=>{recentList=[];localStorage.removeItem('waveRecent');show('recent')}));channels(recentList.map(u=>data.find(d=>d[2]===u)).filter(Boolean))}
 else if(v==='fav'){bar.append('我的收藏 · '+names[m]);channels(data.filter(d=>fav.has(d[2])))}
 else{let arr=groups.get(c),sel=el('select');bar.append(el('strong',region(c)+' · '+arr.length),sel);sel.add(new Option('全部分类',''));for(let [k,a] of d3.group(arr,category))sel.add(new Option(k+' · '+a.length,k));sel.onchange=()=>channels(arr.filter(d=>!sel.value||category(d)===sel.value));channels(arr)}}
 draw()
}
function choose(c){let p=points.find(a=>a.c===c);if(p)[lon,lat]=p.xy;show('country',c)}
function randomPlay(){let d=d3.shuffle(data.slice()).find(x=>x!==current)||data[0];choose(d[0]);queue=data;play(d)}
function stopPlay(){hls?.destroy();hls=null;screenBox.replaceChildren();player.hidden=true}
const screenBox=$('screen')
function play(d){
 stopPlay();current=d;let [c,n,u]=d;player.hidden=false;now.textContent=flag(c)+' '+n;msg.textContent='';source.href=u
 recentList=[u,...recentList.filter(a=>a!==u)].slice(0,60);localStorage.waveRecent=JSON.stringify(recentList);syncFav()
 msg.textContent=d[4]||'';source.textContent='打开来源 ↗';if(queue.length===0)queue=data
 if(m===2||youtube(d)){if(u.startsWith('https'))screenBox.append(el('p','点击下方链接，在实景提供方网站观看。'));else{let f=el('iframe');f.allowFullscreen=true;f.src='https://www.youtube.com/embed/'+u+'?autoplay=1';screenBox.append(f);source.href=d[5]||'https://youtu.be/'+u;source.textContent=d[5]?'访问官网 ↗':'在 YouTube 打开 ↗'}return}
 let v=el(m?'audio':'video');v.controls=v.autoplay=v.playsInline=true;screenBox.append(v)
 let fail=()=>{if(v.isConnected)msg.textContent='无法播放，请打开来源或尝试其他频道。'};v.onerror=fail
 if(u.includes('.m3u8')&&Hls.isSupported()){hls=new Hls();hls.loadSource(u);hls.attachMedia(v);hls.on(Hls.Events.ERROR,(_,e)=>{if(e.fatal)fail()})}else v.src=u
}
onkeydown=e=>{if(e.key==='Escape'){closeMenus();stopPlay()}}
const ctx=map.getContext('2d'),proj=d3.geoOrthographic().precision(.45),path=d3.geoPath(proj,ctx),grid=d3.geoGraticule10(),stars=Array.from({length:950},()=>[Math.random(),Math.random(),Math.random()]);let points=[],w,h,r,drag
function draw(){
 if(!world)return
 r=Math.min(w,h)*.417*z;proj.translate([w/2,h/2]).scale(r).rotate([-lon,-lat])
 let g=ctx;g.clearRect(0,0,w,h);for(let [x,y,a] of stars){g.fillStyle='rgba(180,215,255,'+a*.53+')';g.fillRect(x*w,y*h,a*1.6,a*1.6)}
 function shape(s,f,l,b){g.beginPath();path(s);if(f){g.fillStyle=f;g.fill()}if(l){g.strokeStyle=l;g.lineWidth=b;g.stroke()}}
 let sphere={type:'Sphere'};g.shadowColor='#228fff';g.shadowBlur=35;shape(sphere,'#09234a','#58bcff',2);g.shadowBlur=0
 shape(grid,null,'#225788',.45)
 for(let f of world)shape(f,f.c&&(f.c===hover||f.c===selected)?'#53bdf4':'#24659a','#0d365f',.8)
 let grad=g.createRadialGradient(w/2-r*.28,h/2-r*.4,r*.1,w/2,h/2,r)
 ;['#75efff33','#07295511','#00163166','#000c22aa','#50baff99'].forEach((s,i)=>grad.addColorStop([0,.46,.8,.958,1][i],s));shape(sphere,grad,'#85d6ff',1)
 for(let p of points){p.pos=null;if(!groups.has(p.c)||d3.geoDistance(p.xy,[lon,lat])>1.54)continue
 let [x,y]=p.pos=proj(p.xy);g.shadowBlur=9;g.shadowColor='#00eeff';g.fillStyle=p.c===selected?'#ffbd39':'#abffff';g.beginPath();g.arc(x,y,p.c===selected?6:3,0,7);g.fill();g.shadowBlur=0}
}
function size(){w=stage.clientWidth;h=stage.clientHeight;let d=Math.min(devicePixelRatio,2);map.width=w*d;map.height=h*d;map.style.width=w+'px';map.style.height=h+'px';ctx.scale(d,d);draw()}
function zoom(s){z=Math.min(6,Math.max(.7,z*s));draw()}
map.onwheel=e=>zoom(e.deltaY>0?.9:1.11)
function hit(x,y){let p=points.find(a=>a.pos&&Math.hypot(x-a.pos[0],y-a.pos[1])<7);if(p)return p.c;if(Math.hypot(x-w/2,y-h/2)>r)return;let xy=proj.invert([x,y]);return world?.find(f=>groups.has(f.c)&&d3.geoContains(f,xy))?.c}
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY,lon,lat];tip.hidden=true}
map.onpointermove=e=>{let x=e.offsetX,y=e.offsetY;if(drag){lon=drag[2]-(x-drag[0])*60/r;lat=Math.max(-89,Math.min(89,drag[3]+(y-drag[1])*60/r));draw();return}
 let c=hit(x,y);if(c!==hover){hover=c;draw()}map.style.cursor=c?'pointer':'grab';tip.hidden=!c;if(c){tip.textContent=region(c);tip.style.left=Math.min(w-135,x+12)+'px';tip.style.top=Math.max(0,y-46)+'px'}}
map.onpointerleave=()=>{tip.hidden=true;hover=null;draw()}
map.onpointercancel=()=>drag=null
map.onpointerup=e=>{if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<5){let c=hit(e.offsetX,e.offsetY);if(c)choose(c)}drag=null}
home();size();onresize=size
d3.json('countries-110m.json').then(j=>{world=topojson.feature(j,j.objects.countries).features;for(let f of world){f.c=codes[f.id];if(f.c)points.push({c:f.c,xy:({US:[-99,39],FR:[2,47],JP:[138,36],IT:[12,43],GB:[-2,53]})[f.c]||d3.geoCentroid(f)})}for(const [c,xy] of Object.entries(centers))if(!points.some(p=>p.c===c))points.push({c,xy});draw()})
