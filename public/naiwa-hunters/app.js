'use strict';
const assets={};
'use strict';
const $=id=>document.getElementById(id), main=$('main'), dlg=$('dlg'), dock=$('dock'), letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890αβγδεζηθικλμνξοπρστυφχψω';
const enc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=i=>String(i).padStart(2,'0');
let roles=[],idx=0,votes={},pick=[],token,working=false,timer,seen={},previous;
const api=async(path,body,key=token)=>{
 const res=await fetch('/lottery/live-api/naiwa-hunters/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...body?{'Content-Type':'application/json'}:{}},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout?.(15000)});
 if(res.status===429)throw Object.assign(Error('操作太快'),{retry:Number(res.headers.get('Retry-After'))||30});
 if(!res.ok)throw Error('请求未成功（'+res.status+'）');
 return res.json()
};
const icon=path=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
const zoom=icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>'),close=icon('<path d="m6 6 12 12M6 18 18 6"/>');
function toast(msg){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;timer=setTimeout(()=>$('toast').hidden=true,3000)}
function modal(title,content){
 dlg.innerHTML='<div class="dialogtop"><h2 id="dlgtitle">'+enc(title)+'</h2><button aria-label="关闭" id="close">'+close+'</button></div>'+content;
 $('close').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
// The original sheet keeps its dimensions when single-image options are appended.
function singlePhoto(r,num){return '/lottery/live-api/naiwa-art/h'+pad(r.id)+'-'+pad(num)+'.jpg'}
function art(r,a){
 const i=letters.indexOf(a), single=i>=r.sheetCount;
 const src=single?singlePhoto(r,i+1):assets[pad(r.id)+'-1.webp'];
 const layout=single?'single':'rows'+Math.ceil(r.sheetCount/6)+' col'+i%6+' row'+Math.floor(i/6);
 const alt=enc(r.name+' '+(i+1)+' '+r.titles[i]);
 return '<span class="art '+layout+'"><img draggable="false" decoding="async"'+(single?' loading="lazy"':'')+' alt="'+alt+'" src="'+src+'"></span>';
}
// Keep stored vote IDs stable. Display numbers always follow the atlas positions.
const numberOf=a=>letters.indexOf(a)+1;
const selectionText=ids=>[...ids].map(numberOf).join(' › ');
function arrange(r){return [...letters.slice(0,r.titles.length)]}
function remember(){try{localStorage.setItem('hunterAll.drafts',JSON.stringify({seen,idx}))}catch{}}
function counts(){return [roles.filter(r=>votes[r.id]).length,roles.filter(r=>votes[r.id]==='').length]}
function progress(){
 const [count,skip]=counts();$('progress').max=roles.length;$('progress').value=count+skip;
 $('count').textContent='已投 '+count+' / '+roles.length;$('skips').textContent=skip?'跳过 '+skip+' 题':'';
}
function show(i){
 if(working)return;
 if(dlg.open)dlg.close();idx=i;remember();progress();window.scrollTo(0,0);
 if(!roles[i])return finish();
 const r=roles[i],saved=votes[r.id];
 pick=[...(seen[r.id]??saved??'')];dock.hidden=false;
 main.innerHTML='<div class="heading"><div><div class="title"><span class="tag">'+pad(r.id)+' / '+roles.length+'</span><h1 tabindex="-1">'+enc(r.name)+'</h1></div><p class="sub">'+r.titles.length+' 款 · 选 1～3 款，选一个就能提交。</p></div><div class="tools"><button id="ranking" hidden>看排名</button><button id="edit">调名次</button></div></div><div class="cards">'+arrange(r).map(a=>{
  const t=enc(r.titles[letters.indexOf(a)]);return '<article class="tile"><button class="card" data-code="'+a+'" aria-label="'+numberOf(a)+' '+t+'">'+art(r,a)+'<span class="name"><span class="letter">'+numberOf(a)+'</span>'+t+'</span><span class="mark" hidden></span></button><button class="zoom" data-big="'+a+'" aria-label="放大 '+numberOf(a)+' '+t+'">'+zoom+'</button></article>'
 }).join('')+'</div><div class="note"><span id="saveState"></span> · <button id="about">投票说明</button><br>第五人格 × 奶娃　非官方同人创作</div>';
 $('ranking').onclick=()=>rankingDialog(r);$('edit').onclick=edit;$('about').onclick=about;
 main.querySelectorAll('.card').forEach(b=>b.onclick=()=>toggle(b.dataset.code));
 main.querySelectorAll('.zoom').forEach(b=>b.onclick=()=>enlarge(b.dataset.big));
 update();main.querySelector('h1').focus({preventScroll:true});
}
main.addEventListener('error',e=>{
 const im=e.target;
 if(im.tagName!=='IMG')return;
 const failed=im.closest('.tile');
 if(!failed||failed.querySelector('.retry'))return;
 const b=document.createElement('button');b.className='retry';b.textContent='图片加载失败，重试';
 b.onclick=()=>{b.remove();const url=new URL(im.src);url.searchParams.set('retry',Date.now());im.src=url.href};
 failed.append(b);
},true);
function update(){
 const r=roles[idx];if(!r)return;
 for(const b of main.querySelectorAll('.card')){
  const j=pick.indexOf(b.dataset.code),m=b.querySelector('.mark');b.setAttribute('aria-pressed',String(j>=0));m.hidden=j<0;m.textContent=j<0?'':'第 '+(j+1)+' 名';
  b.disabled=working
 }
 $('ranks').innerHTML=[1,2,3].map(n=>{
  const a=pick[n-1];
  if(!a)return '<button class="slot" disabled>'+(n===1?'首选':'可选')+'</button>';
  const label='第'+n+'名 '+numberOf(a)+' 号';
  return '<div class="chosen"><button class="slot" aria-label="调整'+label+'">'+art(r,a)+'<b><span>'+n+' · </span>'+numberOf(a)+'</b></button>'+
    '<button class="remove" data-remove="'+(n-1)+'" aria-label="删除'+label+'" title="删除'+label+'">'+close+'</button></div>';
 }).join('');
 $('ranks').querySelectorAll('.chosen button').forEach(b=>{
  b.disabled=working;
  b.onclick=b.hasAttribute('data-remove')?()=>removePick(+b.dataset.remove):()=>edit()
 });
 $('edit').disabled=working||pick.length<2;$('prev').disabled=working||!idx;$('next').disabled=working||(!pick.length&&!votes[r.id]);$('pass').disabled=working;$('list').disabled=working;
 const saved=votes[r.id],same=pick.join('')===saved;
 $('ranking').hidden=!saved;$('ranking').disabled=working;
 $('next').textContent=working?'保存中…':same&&saved?'下一题':saved?(pick.length?'更新本题':'撤回本题'):pick.length?'提交本题':'请选择 1～3 款';
 $('pass').textContent=saved?'保留原票':'跳过';$('saveState').textContent=saved?'已投 '+selectionText(saved)+(same?'':' · 修改未提交'):saved===''?'已跳过，仍可投票':'本题未投票';
}
function toggle(a){
 if(working)return false;
 if(pick.includes(a))pick=pick.filter(x=>x!==a);else if(pick.length===3){edit(a);return false}else pick.push(a);
 changed();return true
}
function changed(){seen[roles[idx].id]=pick.join('');remember();update()}
function removePick(j){
 if(working||!pick[j])return;
 pick.splice(j,1);changed();
 if(dlg.open){
  if(!pick.length){dlg.close();return}
  edit();
  dlg.querySelector('[data-remove="'+Math.min(j,pick.length-1)+'"]')?.focus()
 }
}
function edit(replace){
 if(working)return;
 if(typeof replace!=='string')replace='';
 let r=roles[idx];
 modal(replace?'用 '+numberOf(replace)+' 替换哪一款？':'调整选择顺序',pick.length?pick.map((a,j)=>'<div class="step"><span class="num">'+(j+1)+'</span>'+art(r,a)+'<b>'+numberOf(a)+' '+enc(r.titles[letters.indexOf(a)])+'</b>'+(replace?'<button data-replace="'+j+'">替换</button>':'<button aria-label="'+numberOf(a)+' 上移" data-j="'+j+'" data-m="-1" '+(!j?'disabled':'')+'>↑</button><button aria-label="'+numberOf(a)+' 下移" data-j="'+j+'" data-m="1" '+(j===pick.length-1?'disabled':'')+'>↓</button><button class="remove" data-remove="'+j+'" aria-label="删除 '+numberOf(a)+' 号">删除</button>')+'</div>').join(''):'<p>先选择一款喜欢的造型。</p>');
 dlg.insertAdjacentHTML('beforeend','<div class="actions"><button id="back" class="primary">'+(replace?'取消':'回到选图')+'</button></div>');$('back').onclick=()=>dlg.close();
 dlg.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>removePick(+b.dataset.remove));
 dlg.querySelectorAll('[data-replace]').forEach(b=>b.onclick=()=>{pick[+b.dataset.replace]=replace;changed();dlg.close()});
 dlg.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{let j=+b.dataset.j,k=j+(+b.dataset.m);[pick[k],pick[j]]=[pick[j],pick[k]];changed();edit();dlg.querySelector('[data-j="'+k+'"]:not(:disabled)')?.focus()})
}
function enlarge(a){
 if(working)return;
 const r=roles[idx],seq=arrange(r),i=seq.indexOf(a),num=numberOf(a),title=r.titles[i];
 const source=singlePhoto(r,num);
 const label=r.name+' '+num+' '+title;
 modal(r.name+'   '+num+' · '+title,
  '<div class="big"><span class="loading" role="status">正在加载高清单图…</span></div>'+
  '<div class="picture-tools"><a id="full" target="_blank" rel="noopener">查看大图</a><a id="saveOne">'+icon('<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>')+'保存单图</a></div>'+
  '<div class="actions"><button id="left" aria-label="上一款">←</button><button class="primary" id="choose">'+(pick.includes(a)?'取消第 '+(pick.indexOf(a)+1)+' 名':pick.length===3?'替换已选款':'选为第 '+(pick.length+1)+' 名')+'</button><button id="right" aria-label="下一款">→</button></div>');
 const pane=dlg.querySelector('.big'),full=$('full'),save=$('saveOne');
 save.download=r.name+'-'+pad(num)+'-'+title+'.jpg';
 function load(retry=false){
  const photo=new Image();
  photo.alt=label;photo.className='original';
  photo.onload=()=>{
   if(!pane.isConnected)return;
   pane.replaceChildren(photo);
   full.href=photo.src;save.href=photo.src;
  };
  photo.onerror=()=>{
   if(!pane.isConnected)return;
   const retryButton=document.createElement('button');
   retryButton.textContent='单图加载失败，点此重试';
   retryButton.onclick=()=>{retryButton.disabled=true;retryButton.textContent='加载中…';load(true)};
   pane.replaceChildren(retryButton)
  };
  photo.src=source+(retry?'?retry='+Date.now():'');
 }
 load();
 $('choose').onclick=()=>{if(toggle(a))dlg.close()};$('left').onclick=()=>enlarge(seq[(i+seq.length-1)%seq.length]);$('right').onclick=()=>enlarge(seq[(i+1)%seq.length]);
 let touch;
 pane.ontouchstart=e=>{touch=e.touches.length===1&&(!window.visualViewport||visualViewport.scale===1)?e.touches[0]:null};
 pane.ontouchcancel=pane.oncontextmenu=()=>{touch=null};
 pane.ontouchend=e=>{
  if(!touch||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)$(dx>0?'left':'right').click()
 };
}
dlg.onkeydown=e=>{if($('left')&&['ArrowLeft','ArrowRight'].includes(e.key))$(e.key==='ArrowLeft'?'left':'right').click()};
function about(){modal('投票说明','<div class="dialogtext"><p>所有造型均可参选。每个角色的造型都从 1 号开始，按款号顺序展示。放大后可以左右切换，长按图片或点「保存单图」即可保存当前款。</p><p>每题选 1～3 款。按点选顺序自动排好，点底部缩略图可调序，点旁边的 × 可删除。点「提交本题」即保存本题并显示排名。只投一题也有效，无需再提交整份问卷。已投的角色可随时点「看排名」回看。跳过不计票，可随时从「选角色」返回。</p><p>无需登录。同一浏览器改票会覆盖原票。浏览器使用本地存储和 Cookie 保留随机身份。服务器按匿名标识保存选择和时间，并临时限制同一网络的密集投票。清除全部网站数据或换浏览器可能丢失进度。</p><p>依次计 3、2、1 分，没选的位置不计分。图片为 AI 辅助创作，参考游戏形象及奶娃表情包。</p></div>')}
function list(filter='all'){
 modal('选择监管者','<input autocomplete="off" type="search" id="search" class="search" aria-label="搜索角色" placeholder="输入角色名或编号"><div class="choices"></div><div class="actions"><button id="done">'+(counts()[0]?'结束本次投票':'查看进度')+'</button><button id="all">全部角色</button></div>');
 function draw(){
 let q=$('search').value.trim(),box=dlg.querySelector('.choices');box.innerHTML=roles.map((r,i)=>{
  const val=votes[r.id];if(!(r.name+pad(r.id)).includes(q)||filter==='skip'&&val!=='')return '';
  return '<button data-i="'+i+'" class="'+(idx===i?'here ':'')+(val?'done':'')+'">'+pad(r.id)+' '+enc(r.name)+'<small>'+(val?'已投 '+selectionText(val):val===''?'已跳过':seen[r.id]?'草稿':'未投')+'</small></button>'
 }).join('')||'<p>没有匹配的角色</p>';box.querySelectorAll('button').forEach(b=>b.onclick=()=>show(+b.dataset.i))
 }
 $('search').oninput=draw;$('all').onclick=()=>list();$('done').onclick=()=>show(roles.length);draw()
}
$('list').onclick=()=>list();
function advance(){
 let next=roles.findIndex((r,i)=>i>idx&&votes[r.id]===undefined);
 if(next<0)next=roles.findIndex(r=>votes[r.id]===undefined);
 show(next<0?roles.length:next)
}
async function submit(skip,withdraw=false){
 if(working)return;
 const r=roles[idx],ranking=skip?'':pick.join('');
 if(!skip&&!pick.length&&votes[r.id]&&!withdraw){
  modal('撤回'+r.name+'的投票？','<p>本题将记为跳过，其他角色的选票不变。你可以随时回来重新投票。</p><div class="actions"><button id="cancelWithdraw">取消</button><button id="withdraw" class="primary">确认撤回</button></div>');
  $('cancelWithdraw').onclick=()=>dlg.close();
  $('withdraw').onclick=()=>{dlg.close();submit(false,true)};
  return
 }
 if(!skip&&!withdraw&&(pick.length<1||pick.length>3))return;
 if((skip&&votes[r.id])||votes[r.id]===ranking){delete seen[r.id];advance();return}
 working=true;update();
 try{
  let result=await api('votes',{role:r.id,ranking});
  if(!result.ok||result.ranking!==ranking)throw Error('未确认保存');
  votes[r.id]=ranking;delete seen[r.id];working=false;remember();progress();update();
  if(withdraw){toast(r.name+'的选票已撤回');return}
  if(skip){advance();toast(r.name+'已跳过')}else rankingDialog(r,true)
 }catch(e){working=false;update();toast(e.retry?'投票较频繁，请在 '+e.retry+' 秒后重试，选择已保留。':'未能保存，请检查网络并重试。选择已保留。')}
}
$('prev').onclick=()=>show(idx-1);$('pass').onclick=()=>submit(true);$('next').onclick=()=>submit(false);
function finish(){
 dock.hidden=true;const [a,b]=counts(),left=roles.length-a-b;
 main.innerHTML='<section class="finish"><img width="84" src="'+document.querySelector('.brand img').src+'" alt=""><h1>'+(a?'投票已保存':left?'投票进度':'这轮选完啦')+'</h1><p>已投 '+a+' 题 · 跳过 '+b+' 题 · 剩余 '+left+' 题</p><p class="muted">'+(a?'可以直接关闭页面。未投的角色不受影响，随时能回来继续或改票。':'可以只投喜欢的角色，每题单独提交。')+'</p><div class="actions">'+(left?'<button class="primary" id="continue">继续投票</button>':'')+(b?'<button id="redo">补投跳过的题</button>':'')+'<button id="review">回看选择</button></div><a class="home" href="../naiwa-vote/">返回首页，选择其他阵营</a></section>';
 if(left)$('continue').onclick=advance;if(b)$('redo').onclick=()=>list('skip');$('review').onclick=()=>list()
}
async function start(){
 try{
 const meta=await (await fetch('/lottery/__release.json',{cache:'no-cache'})).json();
 if(!/^[a-f0-9]{20}$/.test(meta.asset_version))throw Error('图片版本异常');
 roles=[{"id":1,"name":"厂长","titles":["鲨鱼扛肩","金海捞宝","王剑点地","茶席偷腥","神灯许愿","午休挠头","怨火出掌","翻板添火","红娃抛投","换位急停","虚影夹击","双娃守门","传火烤串","鲨口拔河","玩偶罢工","冤种爸爸","板区头疼","偷偷吃瓜","收棒回身","椅旁立娃","椅边震慑","落地一棒","点拆罚站","火往哪跑","接火上岗","守机突袭","开局遛圈","嗜金海怪","鲨鱼连帽衫"],"sheetCount":27},{"id":2,"name":"小丑","titles":["红鼻谢幕","皇冠失衡","变脸献艺","南瓜捣蛋","转圈舞步","看我喷火","拧紧钻头","风翼加速","长锯起步","一锯破板","蓄力偷袭","二阶飞车","修车师傅","礼帽漏风","一箱零件","轮胎冒烟","鼻子发射","追累了","擦墙火星","侧切追身","命中收锯","绕角续锯","半路断锯","追了个寂寞","耐心长锯","越治越久","预判放板","这把我追谁","一米都没开","全新，只响过","变脸王","火箭独轮车"],"sheet":"02-2.webp","sheetCount":30},{"id":3,"name":"鹿头","titles":["守林远眺","金匠开工","圣诞惊喜","蒸汽升腾","熔铁闻香","鹿角挂衣","夹口朝外","拉墙起飞","落地震荡","连钩摆荡","荆棘缠身","落叶追踪","钩住饭盒","天线太长","雪球偷袭","陷阱夹饼","角上秋千","盘链打盹","抬链回腕","俯身出钩","蓝衣拉回","窗外飞钩","椅子上钩","双夹落空","门前截胡","必经之夹","钩子拐弯","金匠","角上失物招领"],"sheetCount":27},{"id":4,"name":"杰克","titles":["绅士欠身","渡人点灯","红酒谢客","金纹盘旋","邪眼偷看","夜香献花","指缝生雾","寒雾轻挑","拖雾追踪","踏雾疾走","半身隐去","雾中牵球","雾里煮茶","爪尖叉面","礼帽藏猫","玫瑰公主抱","雾太浓了","伯爵洗杯","窗边抬爪","扭肩横扫","雾沿墙走","薄墙奇袭","听声闪身","两头受敌","电车拦截","空了又空","贴脸算一次","盛宴伯爵","玫瑰绅士"],"sheetCount":27},{"id":5,"name":"蜘蛛","titles":["丝线走秀","烛光许愿","花篮空降","星图织梦","齿轮上弦","线轴小憩","两端挂网","三网加速","吐丝截窗","缠足慢行","手撕蛛网","丝茧成形","编个围脖","蜡烛吹歪","走线翻车","蛛网捞鱼","线轴滚轮","今天休织","俯身吐丝","白网命中","落地留茧","升阶双吐","侧身躲丝","原地打包","压板命中","织到断粮","板子没完","花祭","随身撑裙架"],"sheetCount":27},{"id":6,"name":"红蝶","titles":["团扇回眸","雪白新娘","仙鹤独立","花嫁旋身","般若探头","扇后娇羞","放蝶点路","越窗追蝶","落蝶上肩","回头急刹","侧扇截路","空中寻人","扇风过猛","蝴蝶停鼻尖","般若也害羞","等到睡着","鹤翅打结","扇子变躺椅","离地悬身","旋袖回身","牵球掠过","守椅落地刀","被盯到倒退","薄墙抄近路","迎面吃板","空投追蝶","落地没算上","十三娘","扇里藏蝶"],"sheetCount":27},{"id":7,"name":"黄衣之主","titles":["黄袍登场","海神起浪","主厨尝味","苔上小憩","兜帽偷看","潮汐鞠躬","脚下冒泡","指挥重拍","追踪指向","围住窗口","凝视追拍","贴地蓄击","章鱼烧老板","给我挠挠","海神晕船","自己缠住","谁先眨眼","深海举杯","群触听令","长袖招引","新触破土","守椅双拍","绕根白忙","快拍拦路","假救骗拍","手就这么长","扛完照救","波塞冬","触手代劳"],"sheetCount":27},{"id":8,"name":"宿伞之魂","titles":["白伞听雨","黑铃唤魂","东风拂面","神眷展翅","安魂小调","一伞两色","远投镇魂","黑影落伞","收伞回手","长伞蓄扫","摇铃截救","绿雾摄魂","伞反了","耳朵受不了","长辫打结","羽扇午休","雨下在伞里","指挥失控","悬伞换魂","仰身荡魄","白袖引魂","假传真堵","落点吃板","铃声抢窗","侧步躲铃","越跑越近","起飞被截","东风遥","伞不够大"],"sheetCount":27},{"id":9,"name":"摄影师","titles":["邀君入镜","月下扑球","黑羽降临","圣诞快照","绅士佩剑","褪色一半","闪光定格","跨进照片","相中挂椅","切回现实","脚印回溯","影像破裂","底片洗澡","镜头舔花","拍我自己","羽毛进镜","白发理不顺","照片当毯","翻掌开相","循迹举牌","椅边横扫","暗杀机位","扑了空机","回到原点","出生点迷路","原地抓包","镜里也修","宿醉","老式照相蛙"],"sheetCount":27},{"id":10,"name":"疯眼","titles":["老匠扛锤","冷芯启动","隐士磨刀","拆卸现场","目镜放大","锤头点地","开机搜人","预判起墙","铁门封路","隔墙拦修","超频连发","提锤截击","螺丝藏哪","锤子太沉","机关摇椅","自己装反","机械夹瓜","忙到冒烟","俯身接管","机械敲键","翻越铁栅","绕完是牢","电量被偷","隔台反封","急转空墙","椅前差一步","反被关门","无芯","锤头拐杖"],"sheetCount":27},{"id":11,"name":"梦之女巫","titles":["蛇发招手","金蛇昂首","回眸一笑","针线大师","焰翼伸懒腰","镐尖点地","梦里贴身","寄生选点","交接追击","夹窗拦路","标记落地","脱控回跑","双线加班","今天罢工","蛇尾打结","真假本体","发梢闹脾气","一镐开瓜","探腕寄生","信徒苏醒","隔板包抄","身后偷刀","卡狗现场","压轴守门","无形尴尬","当面驱散","窗边截胡","蛇发招手·初稿","金蛇昂首·初稿","回眸一笑·初稿","针线大师·初稿","焰翼伸懒腰·初稿","镐尖点地·初稿","梦里贴身·初稿","寄生选点·初稿","交接追击·初稿","夹窗拦路·初稿","标记落地·初稿","脱控回跑·初稿","双线加班·初稿","今天罢工·初稿","蛇尾打结·初稿","真假本体·初稿","发梢闹脾气·初稿","一镐开瓜·初稿","身后偷刀·初稿","卡狗现场·初稿","压轴守门·初稿","瓦姬特","信徒随我"],"sheetCount":48},{"id":12,"name":"爱哭鬼","titles":["庭院小管家","雪地滑坡","夜营烤火","一触成金","糖丝缠头","当铺收宝","落枝生根","折枝备用","两树成路","吸火提速","甩斧送火","双火绕行","眼泪浇树","袋帽漏风","没柴了","谁拉谁","点不着","树根打秋千","引根起跑","沿根举斧","张掌引火","盲区拉火","拉了个空","卡窗种松","树都挤一块","预判绕椅","小树没保住","落枝生根·初稿","折枝备用·初稿","两树成路·初稿","吸火提速·初稿","甩斧送火·初稿","双火绕行·初稿","眼泪浇树·初稿","袋帽漏风·初稿","没柴了·初稿","谁拉谁·初稿","点不着·初稿","树根打秋千·初稿","引根起跑·初稿","沿根举斧·初稿","张掌引火·初稿","盲区拉火·初稿","拉了个空·初稿","卡窗种松·初稿","点金","小树长在头上"],"sheetCount":45},{"id":13,"name":"孽蜥","titles":["试探吐信","水晶蜕壳","环蛇托腮","圣诞惊喜","吹给谁听","红鳞谢幕","弹簧起步","拐弯二跳","收腿直落","裂板坠击","空中索敌","落地补刀","舌尖偷吃","尾巴绊脚","体力见底","晶体打滑","究竟谁钓谁","蜥蜴学者","凌空平展","追到板前","门口震飞","椅前双倒","房梁克星","水做的蜥蜴","极限落点","左右横跳","闪跳亏大了","舌尖偷吃·修订","尾巴绊脚·修订","体力见底·修订","晶体打滑·修订","究竟谁钓谁·修订","蜥蜴学者·修订","舌尖偷吃·初稿","尾巴绊脚·初稿","体力见底·初稿","晶体打滑·初稿","究竟谁钓谁·初稿","蜥蜴学者·初稿","凌空平展·初稿","追到板前·初稿","门口震飞·初稿","结晶体","同门研究员"],"sheetCount":42},{"id":14,"name":"红夫人","titles":["镜刃提裙","海月听潮","谢幕飞吻","最后半拍","宴前试味","红心裁决","拨水起镜","镜外同步","镜倾追踪","换位过板","入镜追身","隔墙封路","谁最漂亮","水镜洗脸","裙撑卡门","海浪回敬","茶会暂停","舞伴罢演","斜指立镜","转身追影","震慑收刃","换位截击","开局照空气","小猴断镜","偷到机后","前后夹心","赶路专镜","镜刃提裙·初稿","海月听潮·初稿","谢幕飞吻·初稿","最后半拍·初稿","宴前试味·初稿","红心裁决·初稿","拨水起镜·初稿","镜外同步·初稿","镜倾追踪·初稿","换位过板·初稿","入镜追身·初稿","隔墙封路·初稿","谁最漂亮·初稿","水镜洗脸·初稿","裙撑卡门·初稿","海浪回敬·初稿","茶会暂停·初稿","舞伴罢演·初稿","换位截击·初稿","开局照空气·初稿","小猴断镜·初稿","夜潮","镜子先笑了"],"sheetCount":48},{"id":15,"name":"26号守卫","titles":["很高兴认识你","三月茶会","小鸭列队","大厨开盖","破壳报到","西部正午","脚边布雷","隔板抛球","拨针算秒","连锁拐弯","遥控时机","装弹专座","闹钟别响","礼帽藏雷","邦邦炒锅","后排小黄鸭","上发条","通宵值班","举棒亮球","钟面对准","木马连爆","一炸三连","弹仓见底","自动守椅","一心二用","齐爆只算一次","十字缝里走","脚边布雷·初稿","隔板抛球·初稿","拨针算秒·初稿","连锁拐弯·初稿","遥控时机·初稿","装弹专座·初稿","一炸三连·初稿","弹仓见底·初稿","自动守椅·初稿","三月兔","定时胖企鹅"],"sheetCount":36},{"id":16,"name":"使徒","titles":["猫爪问候","白金谢幕","翡翠宝座","荒野巡视","校监点名","长杖起舞","猫步截击","分猫包夹","附身锁定","双猫归印","恫吓停工","绕角猫跳","猫审主人","猫条诱捕","披风猫窝","打工犯困","猫毛危机","猫爬架","纵猫先行","高举指引","低头对望","沉默突脸","一晕两个","三人溜了","封路成功","扑到空气","抓错目标","猫爪问候·初稿","白金谢幕·初稿","翡翠宝座·初稿","荒野巡视·初稿","校监点名·初稿","长杖起舞·初稿","猫步截击·初稿","分猫包夹·初稿","附身锁定·初稿","双猫归印·初稿","恫吓停工·初稿","绕角猫跳·初稿","白松露","随主人"],"sheetCount":39},{"id":17,"name":"小提琴家","titles":["发梢开场","炼狱领奏","蛇环返场","军乐正步","孤月独奏","谢幕飞吻","两点成弦","魔音缠身","狂想飞音","层层弦浪","隔板瞄准","分心停机","琴弓抓背","乱发打结","演出无人","练琴吃瓜","走音惊醒","弓当筷子","高扬起弓","柜边成线","俯身甩弓","秒拉断路","隔墙弦浪","预判落空","窄口合奏","又救起来了","反向演奏","琴弓抓背·初稿","乱发打结·初稿","演出无人·初稿","练琴吃瓜·初稿","走音惊醒·初稿","弓当筷子·初稿","炼狱奏曲","大肚共鸣箱"],"sheetCount":33},{"id":18,"name":"雕刻家","titles":["雕刀点睛","王后巡游","夜魔展翼","笼中探头","白兔赶场","侧轮漂移","横向夹击","纵向顶墙","投刀定点","远程扰机","合体冲锋","碎石溅射","失败的小样","车轮不转","兔子变石","棋局急眼","石像代班","加急订单","三像列阵","悬腕刻像","双像将合","窄巷夹心","落窗堵路","扑错方向","贴身合雕","擦肩而过","手忙脚乱","Checkmate","我雕我自己"],"sheetCount":27},{"id":19,"name":"博士","titles":["雷罐启动","征服者礼","西部巡逻","裁纸上工","狂欢开瓶","重剑伸展","直道喷射","一跃劈落","蓄力压场","震起两人","切换红温","超载停摆","挂椅免谈","电量告急","花式剪纸","负重过头","一剑开瓜","罐装汽水","立剑回收","重击落点","蓝电卸能","越板追上","一刀开板","看得见跳不过","摸到一半","绕桶晕车","直冲撞墙","越板追上·初稿","一刀开板·初稿","看得见跳不过·初稿","狂欢时刻","征服","充电午休"],"sheet":"19-2.webp","sheetCount":31},{"id":20,"name":"破轮","titles":["三面开场","神像俯首","玩具兵巡礼","织梦小憩","潮头漂移","轮斧谢幕","卷成一轮","直线开足","原地布夹","碾过留刺","夹住不动","退轮撒钉","反向导航","补胎大师","自己夹了","弯道晕车","三张嘴吃瓜","押错道具","滚轮掠过","甩出钉板","两翼出刺","卡窗一夹","刹不住也赢","隔窗相望","隔空引刺","飞轮躲响指","弯道失控","卷成一轮·初稿","直线开足·初稿","原地布夹·初稿","碾过留刺·初稿","夹住不动·初稿","退轮撒钉·初稿","隔空引刺·初稿","飞轮躲响指·初稿","弯道失控·初稿","三面神","三位一体"],"sheetCount":36},{"id":21,"name":"渔女","titles":["回眸巡海","静戟礼拜","瑶彩踏浪","夏日晒鱼","泪珠入贝","探篓听潮","开弓蓄叉","落叉封窗","折线布水","惊波双湿","回叉截路","湿气满溢","渔获为零","自缠辫子","海边吃瓜","圈个寂寞","珍珠暴雨","捧腹翻船","甩臂出叉","贴地洄游","水渊合围","墙后暗圈","飞轮白收","椅前封路","超距回头","震慑翻窗","反送一板","渔获为零·初稿","自缠辫子·初稿","海边吃瓜·初稿","圈个寂寞·初稿","珍珠暴雨·初稿","捧腹翻船·初稿","百万人鱼","鱼篓有邻居"],"sheetCount":33},{"id":22,"name":"蜡像师","titles":["妹妹靠肩","怒火开炉","泡沫洗澡","粉焰领舞","收藏入柜","打磨五官","冷蜡结壳","蜡封门闸","抛块越板","凝蜡碎裂","热蜡追身","蜡衣反溅","暂停营业","奶油师傅","肩上冷战","盘管套脚","独家收藏","热到化了","板前溅蜡","封住窗沿","提管加热","冷热连击","糊了一墙","椅前截停","封机下班","抛物线撞墙","跟枪跑偏","冷热连击·初稿","糊了一墙·初稿","椅前截停·初稿","一蜡俱懵","怒火","蜡烛供暖"],"sheet":"22-2.webp","sheetCount":31},{"id":23,"name":"噩梦","titles":["巡猎疾行","渊中振羽","公爵脱帽","探班抓拍","猎者伏击","鸦落指尖","窥见衣角","放鸦巡机","叼住尾巴","启示破板","拐角再掠","放鸦守椅","鸟抢帽子","眼睛酸了","报错地址","签名追星","羽毛过敏","同款歪头","压肩窥探","低空横掠","噩兆现身","双掠追平","锁了根柱","开门空降","板缝偷袭","请您先飞","一板又一板","窥见衣角·初稿","放鸦巡机·初稿","叼住尾巴·初稿","启示破板·初稿","拐角再掠·初稿","放鸦守椅·初稿","压肩窥探·初稿","低空横掠·初稿","噩兆现身·初稿","溃夜猎者","乌鸦套娃"],"sheetCount":36},{"id":24,"name":"记录员","titles":["拄杖巡视","克拉肯开卷","鹰唳训诫","菌菇归档","执政敲槌","卷宗失衡","审阅全局","记录出刀","正放下板","反播门闸","封机停手","错位宣读","纸堆冒头","自记瞌睡","反向吃瓜","鹰抢案卷","菌菇盖章","开庭憋笑","举卷追录","残影挥杖","倒放抬板","反向返工","好心帮修","远程截门","偷袭机位","只录到发呆","人去机亮","审阅全局·初稿","记录出刀·初稿","正放下板·初稿","反播门闸·初稿","封机停手·初稿","错位宣读·初稿","举卷追录·初稿","残影挥杖·初稿","倒放抬板·初稿","回望·回眸","回望·当庭记录","回望·板又起来了","克拉肯·潮汐巡庭","克拉肯·残影出刀","克拉肯·谁封了我的机","克拉肯","卷宗烫头"],"sheet":"24-2.webp","sheetCount":42},{"id":25,"name":"隐士","titles":["掌心正电","星披谢幕","金帽点地","顾问开会","反手试杖","披风兜风","电流封窗","换极相吸","分摊一击","连机布网","高空索敌","挥杖截路","按哪个键","瞄到眼酸","账怎么算","猫来接管","静电炸毛","电球哑铃","倒杖换极","双手感知","蓝电落门","极限拦救","瞄准落空","封板请绕","出门补电","一刀刮痧","换色太迟","典狱长","两极天平"],"sheetCount":27},{"id":26,"name":"守夜人","titles":["提灯巡雪","日蚀加冕","烧杯观察","鹿角闻风","斧上歇脚","单脚夜巡","逆风难行","吸回半步","翻窗追来","风口加速","侧掠抢位","长柄截弯","伞吹翻了","围巾打结","耳朵接风","提灯取暖","高跷劈叉","吹凉晚餐","展臂掠食","收膝越板","贴地追袭","车上请下","绕背空刀","一吸四个","拐角定身","高墙挡风","拽不回来","蚀日者","晚安小夜灯"],"sheetCount":27},{"id":27,"name":"歌剧演员","titles":["红结开嗓","蓝冠致礼","晨光独舞","幕后献花","卷起裙边","谢幕飞吻","逐影踏步","贴墙潜行","残影接力","回身截击","披风铺路","影中跃出","高音碎杯","假发失守","披风裹身","影子抢麦","花粉破音","谢幕绊脚","托影扬臂","椅前回溯","隔墙抛影","连跳抄近","原地断影","空挥离场","回影续跳","差半步","布偶占位","幕外之音","影子也要谢幕"],"sheetCount":27},{"id":28,"name":"愚人金","titles":["矿镐扛肩","熔火开炉","星核观测","淘金报喜","试试硬度","矿石入袋","飞镐钉墙","牵引贴近","拔镐坍塌","裂缝扩散","引石共振","蓄力掷镐","挖到土豆","熔岩烤串","碎石跟班","一夜暴富","镐比人沉","石头午睡","俯身触地","伸手接镐","举石定位","断救回收","贴墙骗镐","远程停机","逼救截人","骗过两次","镐白扔了","罪恶熔火","拔不出的镐","挖矿前后"],"sheetCount":27},{"id":29,"name":"时空之影","titles":["烟冠招手","门廊邀梦","深海听潮","托腮问诊","怪谈惊读","漂浮行礼","视线诱返","离体探路","石旁伏击","抬手惊扰","追踪透视","瞬移守机","无人机遛弯","不许偷看","石头抱枕","背对背坐","迷宫迷路","刀短一寸","举杖离体","贴身寄宿","陶片现身","回头就中","盯住后脑","拆得真快","寄宿报点","扑空传送","书里藏怪","烟冠招手·初稿","门廊邀梦·初稿","深海听潮·初稿","托腮问诊·初稿","怪谈惊读·初稿","漂浮行礼·初稿","无人机遛弯·初稿","不许偷看·初稿","石头抱枕·初稿","背对背坐·初稿","迷宫迷路·初稿","刀短一寸·初稿","举杖离体·初稿","贴身寄宿·初稿","陶片现身·初稿","墨菲斯的门廊","寄宿同款脸"],"sheetCount":42},{"id":30,"name":"跛脚羊","titles":["羊角巡场","蒸汽铸铁","此地禁行","赛道执哨","甜杖绊脚","拖链耸肩","点笼封路","扩圈包围","反向蹬跃","对侧截人","双笼转点","命中散笼","笼外半刀","自己兜圈","全员越狱","角挂脚链","拿笼盛瓜","原地等人","贴壁跃笼","举钩开场","椅前截救","后撤守椅","刚放就拆","传到怀里","笼中绕柱","反向追丢","全速出界","点笼封路·初稿","扩圈包围·初稿","反向蹬跃·初稿","对侧截人·初稿","双笼转点·初稿","命中散笼·初稿","贴壁跃笼·初稿","举钩开场·初稿","椅前截救·初稿","灰云","随身小牢笼"],"sheetCount":36},{"id":31,"name":"喧嚣","titles":["开场抛球","王冠摘星","鹫羽俯冲","夜花谢幕","点心杂耍","独脚平衡","转台换色","分身夹击","焰区哑火","冰窗慢放","黏土拔腿","三色齐发","还差一色","手忙脚乱","追到打烊","转晕自己","球被偷吃","分身罢工","远端起影","空中翻身","金星爆开","隔板双球","颜色重复","画笔停了","守椅双响","板子管够","还在连打","转台换色·初稿","分身夹击·初稿","焰区哑火·初稿","冰窗慢放·初稿","黏土拔腿·初稿","三色齐发·初稿","还差一色·初稿","手忙脚乱·初稿","追到打烊·初稿","转晕自己·初稿","球被偷吃·初稿","分身罢工·初稿","星之王","三色滚滚球"],"sheetCount":39},{"id":32,"name":"杂货商","titles":["沿街叫卖","玫瑰开价","吹响簧管","财迷数钱","秤边小鸟","递糖招客","脚下枯萎","吸走机芯","藤蔓牵引","碎石炸点","宝石护航","换货时刻","墙都打包","空篮营业","秤砣太沉","菜篮缠脚","只进不出","收摊睡着","秤开新路","追到板边","亮出红砣","重金顶球","下板断藤","反走骗石","空地绕藤","椅前等枯","板下套餐","脚下枯萎·初稿","吸走机芯·初稿","藤蔓牵引·初稿","碎石炸点·初稿","宝石护航·初稿","换货时刻·初稿","秤开新路·初稿","追到板边·初稿","亮出红砣·初稿","重金顶球·初稿","下板断藤·初稿","反走骗石·初稿","自由之爱","本人也是货"],"sheetCount":39},{"id":33,"name":"台球手","titles":["粉擦开局","领袖开球","幽夜摘星","绝缘摆阵","指尖平衡","收杆谢幕","点亮球路","圈住电机","假想穿墙","退杆截路","主球捉人","惯性快翻","球杆指挥家","巧粉喷嚏","套牢自己","滚远了","主球抱枕","退役茶歇","金掌指路","机旁现身","入轨俯冲","擦杆也能留人","守椅空等","跨场截击","绕柱晃空","纸带倒着修","飞轮漏球","自由领袖D","一桌好球"],"sheetCount":27},{"id":34,"name":"女王蜂","titles":["指尖觐见","冰晶振翅","月色蜂舞","花间来信","蜇针瞄准","珠帘午睡","转角汲取","急召回巢","低板穿针","反哺归群","出群急刺","滚过窗沿","蜂王也怕痒","一口甜过头","皇冠超重","全员罢工","花粉扑脸","翅膀当被","协同破板","循群俯身","扬手悬空","翻窗正中","一针扎门框","群到我就到","绕到头晕","回巢快拆","贴脸难瞄","记忆的沉疴","蜂后和小跟班"],"sheetCount":27},{"id":35,"name":"牙医","titles":["请张嘴","智者举冠","釉色调灯","论证失败","镊子夹糖","诊毕鞠躬","近档照脚","爬墙菌丝","沼中探头","穿幕减速","连跳堵路","菌群冲刺","蛀牙也喊疼","镜里有谁","刷到冒泡","灯下烤糖","牙线打结","菌群小花园","扬械亮镜","沼影现身","抛钳立幕","远档截救","一箱空照","椅后开幕","贴脸关灯","墙上开花","急刹躲光","为智者加冕","牙灯照乳牙"],"sheetCount":27},{"id":36,"name":"心兽","titles":["耳畔兽语","银鬃跃起","虎帽伸懒腰","铁链低伏","爪套觉醒","尾尖致礼","蓄力扑猎","落地截击","积蓄追袭","连追折返","嗅到行迹","循迹提速","追到自己","床下真有兽","角上挂袜","爪太长了","狼嚎破音","午睡勿扰","三痕追身","双爪追袭","椅前锁定","直冲拐角扑","贴身跳过头","一冲穿两人","守板反被扑","厚墙拦截","盖章不掉血","芬尼亚","尾巴抱枕"],"sheetCount":27}];
 for(const role of roles){const file=pad(role.id)+'-1.webp';assets[file]='/lottery/assets/'+meta.asset_version+'/portraits/naiwa/'+(role.sheet||file)}
 if(location.hash.startsWith('#results=')){
  let key=location.hash.slice(9);history.replaceState(null,'',location.pathname);return await results(key);
 }
 token=localStorage.getItem('hunterAll.token');
 if(!token||!/^[a-f0-9]{64}$/.test(token)){
  token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem('hunterAll.token',token)
 }
 const state=JSON.parse(localStorage.getItem('hunterAll.drafts')||'{}');seen=state.seen||{};
 votes=(await api('votes')).votes;
 const params=new URLSearchParams(location.search),role=Number(params.get('role')),code=params.has('option')?letters[Number(params.get('option'))-1]:params.get('look');
 const target=roles.findIndex(r=>r.id===role);
 show(target>=0?target:Math.min(state.idx??0,roles.length));
 if(target>=0&&code?.length===1&&arrange(roles[target]).includes(code))enlarge(code);
 }catch(e){$('list').disabled=true;main.innerHTML='<div class="finish"><h2>暂时无法打开</h2><p>请确认网络正常、浏览器允许网站存储，并检查链接是否完整。</p><button id="reloadVote">重新加载</button></div>';$('reloadVote').onclick=()=>location.reload()}
}
function rankChoices(r,counts){
 const rows=r.titles.map((t,i)=>{
  const c=counts[i];
  return {a:letters[i],t,c,s:3*c[0]+2*c[1]+c[2],n:c[0]+c[1]+c[2]}
 });
 const cmp=(a,b)=>b.s-a.s||b.c[0]-a.c[0]||b.c[1]-a.c[1];
 rows.sort(cmp);
 rows.forEach((v,j)=>v.rank=j&&cmp(v,rows[j-1])===0?rows[j-1].rank:j+1);
 return rows
}
async function rankingDialog(r,submitted=false){
 if(!votes[r.id]||roles[idx]!==r)return;
 const nextLabel=roles.some(x=>votes[x.id]===undefined)?'下一题':'查看进度';
 modal(r.name+' · 当前排名','<div class="summary" id="summary" role="status">正在读取票数…</div><div class="leaderboard" tabindex="0" role="region" aria-label="全部造型排名"></div><div class="actions"><button id="reviewVote">改票</button><button id="finishNow">结束本次投票</button><button class="primary" id="continueVote">'+nextLabel+'</button></div>');
 const heading=$('summary'),box=dlg.querySelector('.leaderboard');
 $('reviewVote').onclick=()=>dlg.close();
 $('finishNow').onclick=()=>show(roles.length);
 $('continueVote').onclick=()=>{dlg.close();advance()};
 $('continueVote').focus({preventScroll:true});
 try{
  const data=await api('standings?role='+r.id);
  if(!heading.isConnected||!dlg.open)return;
  if(data.role!==r.id||data.counts?.length!==r.titles.length)throw Error('本题统计未就绪');
  const rows=rankChoices(r,data.counts);
  heading.innerHTML='<strong>'+(submitted?'本题已保存 · ':'')+data.total+' 人参与</strong>　我的选择 '+selectionText(votes[r.id])+'<p>按点选顺序计 3、2、1 分，入选一次计一票。</p>';
  box.innerHTML=rows.map(v=>{
    const mine=votes[r.id].indexOf(v.a);
    return '<div class="standing'+(mine>=0?' mine':'')+'" data-option="'+v.a+'"><b class="position">'+v.rank+'</b>'+art(r,v.a)+'<div><strong>'+numberOf(v.a)+' · '+enc(v.t)+'</strong><small>'+v.n+' 票'+(mine<0?'':' · 我的第 '+(mine+1)+' 名')+'</small></div><b>'+v.s+' 分</b></div>'
  }).join('')+'<p class="muted">同分时依次比较第一名、第二名票数，仍相同则并列。</p>';
 }catch(e){
  if(!heading.isConnected||!dlg.open)return;
  heading.textContent='本题已保存，暂时无法读取排名。';
  box.innerHTML='<button id="retryResults">重试</button>';
  $('retryResults').onclick=()=>rankingDialog(r)
 }
}

async function results(key){
 dock.hidden=true;$('list').hidden=true;
 $('count').textContent='投票统计';$('progress').hidden=true;
 let sel=0,data,lines;
 function draw(){
  const r=roles[sel],rows=data[sel];
  main.innerHTML='<div class="heading"><div><h1>投票统计</h1><p class="sub">共 '+data.reduce((n,v)=>n+v.total,0)+' 张有效票 · '+lines.n+' 个投票浏览器</p></div><div class="actions"><button id="export">导出 CSV</button><button id="reload">刷新</button></div></div><div class="stats"><label>查看角色 <select id="role">'+roles.map((x,i)=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+pad(x.id)+' '+enc(x.name)+'（'+data[i].total+' 票）</option>').join('')+'</select></label><p>有效 '+rows.total+' 票 · 跳过 '+rows.skip+' 次</p><p class="muted">按 3 / 2 / 1 积分，平分时先比第一名票，再比第二名票。完全相同则并列。</p>'+rows.list.map((v,j)=>'<article class="stat"><b>'+(rows.total?v.rank:'—')+'</b>'+art(r,v.a)+'<div><strong>'+numberOf(v.a)+' · '+enc(v.t)+'</strong><p class="muted">第一 '+v.c[0]+'　第二 '+v.c[1]+'　第三 '+v.c[2]+'</p></div><b>'+v.s+' 分</b></article>').join('')+'</div>';
  $('role').onchange=e=>{sel=+e.target.value;draw()};$('reload').onclick=()=>load().catch(()=>toast('读取失败，请重试'));
  $('export').onclick=()=>{
    const q=s=>'"'+String(s).replaceAll('"','""')+'"';
    const csv=[['编号','角色','有效票','跳过','名次','款号','标题','第一名票','第二名票','第三名票','得分'],...roles.flatMap((r,i)=>data[i].list.map(v=>[pad(r.id),r.name,data[i].total,data[i].skip,data[i].total?v.rank:'',numberOf(v.a),v.t,...v.c,v.s]))];
    let url=URL.createObjectURL(new Blob(['\ufeff'+csv.map(row=>row.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
    a.href=url;a.download='奶娃票选统计.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
  }
 }
 async function load(){
  lines=await api('results',null,key);
  data=roles.map(r=>{
   let total=0,skip=0,counts=r.titles.map(()=>[0,0,0]);
   for(let v of lines.results.filter(v=>v.role===r.id)){
    if(!v.ranking){skip+=v.n;continue}total+=v.n;
    [...v.ranking].forEach((a,j)=>{counts[letters.indexOf(a)][j]+=v.n})
   }
   const list=rankChoices(r,counts);
   return {list,total,skip}
  });draw()
 }
 await load()
}
start();
