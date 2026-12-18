'use strict';
const assets={"01-1.webp":"/naiwa/art/01-1.webp?v=0ef08b1557a0fe1d","02-1.webp":"/naiwa/art/02-1.webp?v=e3fb7a9aad96e958","03-1.webp":"/naiwa/art/03-1.webp?v=d233ea2d6ed0bd33","04-1.webp":"/naiwa/art/04-1.webp?v=366e417d81cab27b","05-1.webp":"/naiwa/art/05-1.webp?v=b8e255b3b1bf70a5","06-1.webp":"/naiwa/art/06-1.webp?v=36b3fc292e8e4582","07-1.webp":"/naiwa/art/07-1.webp?v=f53d2fa5bd55892c","08-1.webp":"/naiwa/art/08-1.webp?v=57d5cc7fe96a0cf7","09-1.webp":"/naiwa/art/09-1.webp?v=a85e8c426547b85b","10-1.webp":"/naiwa/art/10-1.webp?v=73e1a7fcf1139fe1","11-1.webp":"/naiwa/art/11-1.webp?v=c4833a1646d6b9d5","12-1.webp":"/naiwa/art/12-1.webp?v=b5607a6308847f5e","13-1.webp":"/naiwa/art/13-1.webp?v=b3bf96c4eee8cfdc","14-1.webp":"/naiwa/art/14-1.webp?v=272fe005b1beb2d2","15-1.webp":"/naiwa/art/15-1.webp?v=a1bc94729a01d507","16-1.webp":"/naiwa/art/16-1.webp?v=63be90660ac460c1","17-1.webp":"/naiwa/art/17-1.webp?v=3eae76220961f307","18-1.webp":"/naiwa/art/18-1.webp?v=cf288fe2773345f7","19-1.webp":"/naiwa/art/19-1.webp?v=bdb5e3701c9dcb12","20-1.webp":"/naiwa/art/20-1.webp?v=426a6a4acc0dff11","21-1.webp":"/naiwa/art/21-1.webp?v=708ce478e11d5b50","22-1.webp":"/naiwa/art/22-1.webp?v=6accb127531fdd36","23-1.webp":"/naiwa/art/23-1.webp?v=d0d17bcd19760201","24-1.webp":"/naiwa/art/24-1.webp?v=def09b884fa7143b","25-1.webp":"/naiwa/art/25-1.webp?v=48444d0a763b28c9","26-1.webp":"/naiwa/art/26-1.webp?v=52125e7d3b675725","27-1.webp":"/naiwa/art/27-2.webp?v=f38b3f6c851adb78","28-1.webp":"/naiwa/art/28-1.webp?v=fce9842648162be7","29-1.webp":"/naiwa/art/29-1.webp?v=c1638f4723bcb54b","30-1.webp":"/naiwa/art/30-1.webp?v=59503b1b1bb63e32","31-1.webp":"/naiwa/art/31-1.webp?v=c69a0f69a486244b","32-1.webp":"/naiwa/art/32-1.webp?v=cc929604d639f5d6","33-1.webp":"/naiwa/art/33-1.webp?v=2ace1dd547d4fdee","34-1.webp":"/naiwa/art/34-1.webp?v=8ba00de519df944f","35-1.webp":"/naiwa/art/35-1.webp?v=c263c8f27d257ec5","36-1.webp":"/naiwa/art/36-1.webp?v=2952caff10e11c53","37-1.webp":"/naiwa/art/37-1.webp?v=04b10cfe4b8849aa","38-1.webp":"/naiwa/art/38-1.webp?v=0331aecd4f34f63a","39-1.webp":"/naiwa/art/39-1.webp?v=34761b1324ed2f6a","40-1.webp":"/naiwa/art/40-1.webp?v=945539ce1d2ee4da","41-1.webp":"/naiwa/art/41-1.webp?v=f4eea537509bc0d3","42-1.webp":"/naiwa/art/42-1.webp?v=092fd6a9c192d0f7","43-1.webp":"/naiwa/art/43-1.webp?v=8fd4e87369260293","44-1.webp":"/naiwa/art/44-1.webp?v=92bb56802ca4c45b","45-1.webp":"/naiwa/art/45-1.webp?v=1f31dd40eb4aba33","46-1.webp":"/naiwa/art/46-1.webp?v=a20db18f73202488","47-1.webp":"/naiwa/art/47-1.webp?v=de96c7a45c41e67c","48-1.webp":"/naiwa/art/48-1.webp?v=6619bfd3761b1207","49-1.webp":"/naiwa/art/49-1.webp?v=e247c9b14a00f70c","50-1.webp":"/naiwa/art/50-1.webp?v=063729d599a4a2e0","51-1.webp":"/naiwa/art/51-1.webp?v=e1596f30aa656e78","52-1.webp":"/naiwa/art/52-1.webp?v=2997c36d01f2c5ac","53-1.webp":"/naiwa/art/53-1.webp?v=59eb0a9b20d60b0b","54-1.webp":"/naiwa/art/54-1.webp?v=22b55633f09f3bbd"};
const $=id=>document.getElementById(id), main=$('main'), dlg=$('dlg'), dock=$('dock'), letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
const enc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=i=>String(i).padStart(2,'0');
let roles=[],idx=0,votes={},pick=[],token,working=false,timer,seen={},previous;
const api=async(path,body,key=token)=>{
 const res=await fetch('/lottery/live-api/naiwa/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...body?{'Content-Type':'application/json'}:{}},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout?.(15000)});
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
function singlePhoto(r,num){return '/lottery/live-api/naiwa-art/s'+pad(r.id)+'-'+pad(num)+'.jpg'}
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
function remember(){try{localStorage.setItem('nv24.drafts',JSON.stringify({seen,idx}))}catch{}}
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
 modal('选择求生者','<input autocomplete="off" type="search" id="search" class="search" aria-label="搜索角色" placeholder="输入角色名或编号"><div class="choices"></div><div class="actions"><button id="done">'+(counts()[0]?'结束本次投票':'查看进度')+'</button><button id="all">全部角色</button></div>');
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
 roles=[{"id":1,"name":"医生","titles":["白帽怕针","流萤扑光","天使摊手","往昔托腮","急诊冲刺","软着陆","听肚皮","流萤举杯","白花吃瓜","增效急救","敏感闪避","给药箱看病","针筒打气","退烧煎蛋","急救队友","自疗脱险","俯身自疗","俯背急救","接班补血","双双趴下","板后加班","检查针筒","出诊准备","流萤","值班护士","包扎失手","倒地自愈","侧卧招手","流萤·新装","针筒急诊包"],"detail":{"i":23,"src":"/naiwa/detail/01.webp?v=46baaf62a86b51c4"},"sheetCount":28},{"id":2,"name":"园丁","titles":["拆椅大作战","侦探放大镜","蓝蝶停手","初晴浇花","蝶舞升空","花香打喷嚏","护盾挡击","旧椅感应","种出扳手","追椅反被追","草帽收租","拆椅收工","椅边翻窗","上椅慢走","拖箱疾跑","蹲拆椅脚","飞椅升空","椅空人逃","忘了修机","拆完又修","草帽祈祷","工具出箱","草帽叉腰","怪鸟","花帽回想","工具箱翻车","螺母去哪了","趴地追踪","怪鸟·新装","工具箱开花"],"detail":{"i":23,"src":"/naiwa/detail/02.webp?v=99a341cd0b4edf3d"},"sheetCount":28},{"id":3,"name":"守墓人","titles":["破土欢呼","奶酪枕头","误点急跑","黄沙挖宝","吹哨发车","铲上滑行","逆风飞帽","潜穿倒板","向下开洞","铲我上班","沙漏卡肚","地下外卖","出土击退","快铲救人","地下挡击","举铲下潜","受击破土","椅边速救","空降救场","铲尽狂奔","跟着下洞","守墓提灯","靠铲休息","奶酪","沙漏倒计时","奶酪拉丝","紫花小憩","奶酪·新装","铲子小雪橇"],"sheetCount":27},{"id":4,"name":"幸运儿","titles":["托盘打滑","失重追包","绿荫救球","空箱叹气","女仆偷吃","星航头灯","四叶草雨","捂嘴偷笑","许愿成真","双物切换","开出空箱","奶蛙扭蛋","概率失控","强光照晕","香水回溯","许愿得球","探身翻箱","搜完转点","开箱报恩","许愿跑偏","箱比机香","抿嘴许愿","四叶好运","女仆装","闭眼许愿","绿荫打盹","开箱歪了","女仆装·新装","包裹签收"],"sheetCount":27},{"id":5,"name":"律师","titles":["地图迷路","纸船领航","骑士指路","夜查脚印","乘风看路","护盾滑跤","倒看航图","书堆午睡","地图显影","地图裹饼","兔耳导航","天平超载","破译飞手","硬扛救人","开门定位","跑动读图","折向墙间","双掌下板","隔墙绕圈","地图见底","导航撞脸","正装领带","展开地图","白兔先生","怀表王座","兔耳缠图","翻窗提速","白兔先生·新装","地图风衣"],"sheetCount":27},{"id":6,"name":"木偶师","titles":["提线蹦迪","发条起步","铃铛舞步","木箱躲猫猫","棋盘对决","雪橇冲刺","机械检修","路易变身","失惧格挡","提线煮面","国王被将","木偶洗衣日","木偶脱身","双人疗愈","恐惧加速","提线跃步","垂首失惧","俯身互愈","护送出椅","白变一次","接手收尾","线偶操控","红衣牵线","KING-h1","王冠翻车","打结啦","王座偷懒","棋局国王","路易学我"],"sheetCount":27},{"id":7,"name":"空军","titles":["起飞检查","乘纸飞机","红梅转身","笑倒机翼","白帽逆风","伞降迷路","听风辨位","行李漂移","军伍驰援","爆米花信号","肚皮停机坪","折扇迫降","命中眩晕","飞越木板","延迟起飞","近身瞄准","枪口上扬","趁烟转点","气球救下","一枪打墙","假枪骗金身","抬手敬礼","鸣枪示意","琼楼遗恨","抱臂等候","落梅吃瓜","信号出膛","琼楼遗恨·新装","信号枪挎包"],"sheetCount":27},{"id":8,"name":"邮差","titles":["威克接信","偷看被抓","圣诞空投","南瓜掷骰","信箱笑翻","王冠催件","等信托腮","迷路摊手","闪送出发","本人包邮","邮筒卡肚","蜗牛加急","三信择一","咬靴留人","诀别翻窗","举信蓄势","松手出发","俯身摸头","一口救下","预判扑空","狗带路了","红帽报到","拆信小跑","圣诞信使","瓜田密报","追风急件","威克扑闹","初拥","同帽送信员"],"sheetCount":27},{"id":9,"name":"心理学家","titles":["吹哨急停","星夜打盹","花冠接力","长夜偷笑","苍鹭比心","钥匙难题","星哨摆钟","银甲笑场","黑玫瑰问号","苍鹭听诊","哨声移情","应激平复","自我催眠","哨吹泡泡","钥匙健身","追逐虚像","双向奔赴","分担恐惧","移情吹哨","牵绊伸手","吹回救人位","等你缓过来","安抚伸手","长发钥匙","长夜","哨声报到","遇袭蜷身","跟错人了","恒梦","请听口哨"],"detail":{"i":24,"src":"/naiwa/detail/09.webp?v=c868436da22a270d"},"sheetCount":28},{"id":10,"name":"慈善家","titles":["灯下开锁","斗牛谢幕","蓝焰吃瓜","海盗呼救","草人装傻","斗牛飞吻","猎手没电","追光压制","强光布阵","手电审讯","光烤爆米花","隐身失败","正面晃晕","灵巧过窗","快手开箱","倒走对光","晃晕小丑","蹲身布灯","砸板接光","照个后背","木马绕灯","双手合十","俯身探照","稻草人","南瓜吓跳","海盗找路","笑到掉帽","斗牛士之吻","便携大灯泡"],"sheetCount":27},{"id":11,"name":"法罗女士","titles":["香雾溜走","孔雀开屏","红裙踏风","深夜破译","笑倒香杖","孔雀吃瓜","暗香失手","红绡摆烂","无声隐匿","挥杖疑踪","香气打结","隐身漏肚","孔雀抢镜","巧计借速","隐匿翻板","手忙脚乱","匿迹疾行","扭身扬香","机旁回眸","假跳骗下楼","谁动了我的机","扶帽观察","香杖转身","苍白冠冕","冠冕沉思","白羽祈愿","救到打瞌睡","苍白冠冕·新装","香杖淑女"],"sheetCount":27},{"id":12,"name":"骑士","titles":["盔里有瓜","玫瑰出击","不羁琴弦","歪冠烦恼","头盔绊脚","献花骑士","红袍低语","钢盔午休","戴盔同化","预判疾驰","摇马出征","头盔炖汤","玫瑰过敏","荣誉脱椅","战术封技","披盔按胸","预见疾奔","地纹救援","鱼叉不回家","一摸椅就慌","谁先动谁输","戴盔行礼","抱盔迎战","红骑士","王冠笑歪","余烬摊手","预见停刀","红骑士·新装","头盔有点大"],"sheetCount":27},{"id":13,"name":"佣兵","titles":["出发系带","猫爪偷瓜","红狼呼喊","灰斗篷起舞","护肘当枕","猫咪炸毛","狼帽笑滚","猫将敬礼","贴墙弹射","延迟硬扛","肘垫溜冰","纸箱封印","狼帽反客","猫爪飞窗","折返突进","椅上拖延","贴角压身","展肘弹离","俯冲脱身","救完再倒","脸刹入墙","兜帽站岗","护肘待发","柴郡猫","肘上蝴蝶","今天休战","弹走了","柴郡猫·新装","护肘超标"],"sheetCount":27},{"id":14,"name":"先知","titles":["月下小憩","羽衣展翅","独行查表","羽毛痒痒","冰月捂嘴","追羽急跑","看不懂了","白枭贴贴","开局巡场","展翼挡刀","人鸟互换","枭巢孵蛋","月亮是饼","隔墙预言","凝视蓄羽","劳神卡窗","归枭落肩","扬掌遣枭","背后挡击","骗鸟不打","真得会算","眼罩预知","托起役鸟","月相","枭眼对视","风衣分瓜","下椅秒鸟","月相·新装","谁在看谁"],"sheetCount":27},{"id":15,"name":"入殓师","titles":["驱魔笑翻","王子沉思","返生惊跳","守钟听响","樱桃补妆","箱边打盹","谢幕鞠躬","钟点赶工","开箱唤灵柩","棺材堵车","粉扑打脸","量身失败","移柩换位","记住你了","金身挡锤","俯身开箱","立棺附容","返生跨步","棺里送队友","出棺撞脸","开局忘放棺","护箱待命","提箱回望","驱魔人","提箱社恐","封印失败","附容落笔","棺里送队友·初稿","出棺撞脸·初稿","开局忘放棺·初稿","驱魔人·新装","棺里还有我"],"sheetCount":30},{"id":16,"name":"冒险家","titles":["龟壳翻车","挖到宝啦","蛋糕变小","背包跳伞","乘风破浪","卷毯吃瓜","教授鉴宝","茶杯摊手","缩成一丁点","书页秒破译","书签本蛙","蜗牛超速","挖到自己","缩小避险","草边藏身","擦身变小","小人跳地窖","眼皮底下溜","红镜抓现行","补机救急","书包立正","开书入迷","怀表探路","爱丽丝","书里躲猫猫","龟速狂奔","无声翻窗","蓄力起跑","草边藏身·初稿","擦身变小·初稿","小人跳地窖·初稿","爱丽丝·新装","书里夹只蛙"],"detail":{"i":23,"src":"/naiwa/detail/16.webp?v=65185ff2e8b9b631"},"sheetCount":31},{"id":17,"name":"咒术师","titles":["一掌定住","椰汁喝懵","花落捂嘴","黑莲起舞","占卜碰壁","咒力过载","海边吃瓜","捧花失手","静坐聚咒","算不准啦","临敌蓄咒","反向施咒","咒像卖椰汁","花束太重","包扎送庇佑","双手引咒","垂腕催咒","咒中胸口","小猴断长锯","解擦送温暖","吃招攒猴","咒像捧心","伸手引咒","繁花卜梦","三层齐爆","受击攒咒","小咒断招","繁花卜梦·新装","咒像也在看"],"sheetCount":27},{"id":18,"name":"哭泣小丑","titles":["蜗壳睡过头","烟花炸毛","落日大笑","小兵摊手","背壳急转弯","庆典礼花腿","黑日谢幕","失控倒挂","直线脱手","爆破借力","泪水发电","喷气理发","蜗牛放风筝","直线加速","爆心眩晕","扣把起跑","牵引冲刺","双人搭车","卡半赶到","偏了一点","谁的锯更快","红围巾","扶住火箭","逐风蜗","火箭顺风车","笑面具下班","半路接客","逐风蜗·新装","笑是画上去的"],"sheetCount":27},{"id":19,"name":"昆虫学者","titles":["蝶翼装睡","烛火追蛾","巫网起飞","网住自己","时钟催眠","蝴蝶假面舞","网兜吃瓜","蜂墙拦截","虫群急送","蜂王面试","网兜煮面","反向采蜜","滑溜翻窗","蜂群推车","虫盾挡击","高挑网兜","虫潮后推","伏板留剂","推离椅边","挡了自家枪","蝴蝶追着跑","面网举拍","放飞虫群","鬼烛","蜂来捂嘴","蒲公英喷嚏","听蜂说话","索菲亚","蜂房房东"],"sheetCount":27},{"id":20,"name":"火灾调查员","titles":["帽檐敬礼","焦糖喷泉","灵狐潜行","灭火骑士","狐火侧翻","爆米花看戏","醉步摇摆","偷懒巡查","挤压弹射","灭生日蜡烛","气囊长错了","烤串调查员","膨胀推开","拔阀回收","飞身越窗","平举瞄准","贴球蓄弹","蓄力破囊","堵住地下室","两颗用光","蛙弹椅飞","头盔报到","气囊充气","灵狐","半醒瘫坐","软管打结","气囊封路","堵住地下室·初稿","两颗用光·初稿","蛙弹椅飞·初稿","灵狐·新装","气囊反客为主"],"sheetCount":30},{"id":21,"name":"玩具商","titles":["打不开啦","鹰冠小憩","惊喜蹦箱","气球拽走","魔法失灵","发条追蝶","金羽扇风","气球泄气","板车起跳","飞翼远眺","玩具卖老板","弹射煎蛋","金翅晾衣架","开箱狂喜","板车回收","俯身收车","蹬板蓄力","悬杆滑翔","飞上大船","差一点撞头","队友先飞","星光小铺","调试跳板","晖之羽","赶工修车","魔杖罢工","空投护肘","晖之羽·新装","弹簧玩具箱"],"sheetCount":27},{"id":22,"name":"舞女","titles":["踩着拍子滑","翼靴起跳","发条脚尖转","盒子怎么停了","护住节拍","头顶开演","谢幕摊手","快拍开场","落地借力","盒里是我","鞋比蛙大","舞池清洁工","慢拍拖步","双弧折返","踩点翻窗","红光调弦","快板起跑","踏拍亮相","踩盒吃板","滑步贴墙","从背后溜走","红帽谢幕","打开舞盒","女武神","笑翻马戏团","慢拍困了","吃瓜看戏","女武神·新装","发条小舞台"],"sheetCount":27},{"id":23,"name":"调香师","titles":["海螺听香","宴会迟到","蝴蝶停手","香水见底","花香上头","泡泡破了","托腮等蝶","留香一刻","回香复位","反向被喷","香水泡澡","香气外卖","高台回香","秒回消伤","回香挡刀","回身喷香","留影跃下","回到洞沿","秒回满血","窗前第二刀","三瓶全空","紫瓶轻嗅","开瓶回眸","珊瑚夫人","香到打喷嚏","倒带回香","玫瑰吃瓜","摩涅莫绪涅之梦","人形忘忧香"],"sheetCount":27},{"id":24,"name":"野人","titles":["苹果领航","齿轮卡住了","林中午睡","冲锋刹不住","叫声比一比","满载归来","英雄举重","一口吃掉","野猪弹射","一声震场","满怒冲锋","今天猪骑我","苹果钓蛙","加油还是加饭","跃板留蹄","替我接招","冲撞救援","受击离鞍","探蹄落窗","顶起追兵","贴角骗刀","冲歪一头猪","猪等下班","尖牙招呼","举果逗猪","大英雄","伙伴去哪了","大英雄·新装","今天轮到谁骑"],"sheetCount":27},{"id":25,"name":"囚徒","titles":["敲到冒电","蛇环开路","放大找线","满电炸毛","冬日省电","电线跳绳","金蛇充电","修机笑场","双机接通","自带充电宝","静电大吸盘","按下大肚键","电圈伏击","双门通电","电下过山车","俯身接线","边跑边电","回望按锁","极限补亮","别动旋钮","进度拔河","卷发通电","连接电路","蝰","缠成一团","妙探灵光","电场爆发","蝰·新装","自带插座"],"sheetCount":27},{"id":26,"name":"小女孩","titles":["布偶骑肩","盒中惊喜","哄睡翻车","金冠歪了","回忆拼图","背包吃瓜","开盒大笑","碎片反推","怜悯传送","布偶带娃","回忆漏勺","纸团雪球","同步助修","脱离加速","背上翻页","奔跑留页","肩后跟随","抱偶祈愿","跳下挡刀","书页送敌","全程搭车","抱偶倾听","贴贴布偶","恶之源","小羊偷笑","秋风放纸鸢","小羊谢幕","恶之源·新装","娃娃抱娃娃"],"sheetCount":27},{"id":27,"name":"逃脱大师","titles":["星炉漂移","王冠遮不住","睡过场了","锁链甩花","藏进星球","找钥匙","链子绊脚","烟圈藏身","脱身前闪","只剩肚子","烟炉开饭","钥匙逃跑了","转椅再见","隔空换位","烟外摸空","摆炉起手","换椅现身","白烟替身","烟里捞人","被眼看穿","钩子到站","手铐亮相","迷烟试探","死生之谕","开锁翻车","神谕降临","魔术谢幕","老子才是老大","到底谁是老大","老大先撤了","老大驾到","死生之谕·新装","钥匙就在背后"],"sheetCount":31},{"id":28,"name":"出版编辑","titles":["压不住稿","一剪成花","截稿狂奔","稿纸也好睡","退稿投篮","校样吃瓜","飞书出发","越改越乱","定稿撒花","触壁回退","稿子审我","打印机罢工","灵感煎蛋","撞上批注","截稿冲刺","展稿划区","双双触壁","侧移开路","推回板下","鼠标三角跳","下半本归我","原稿挥手","校对书稿","未完成的残像","两个结局","四角批注","一起平移","未完成的残像·新装","本人就是书签"],"sheetCount":27},{"id":29,"name":"大副","titles":["钩住帽子","电台开麦","星海躺平","掷骰起跳","船长吃瓜","唱片打碟","望星惊呼","摆表入幻","幻影疾行","怀表煎蛋","船长搁浅","黑胶搓澡","救援易容","五秒惊魂","椅上慢放","背身起表","跑步续摇","虚影跑远","绕椅空刀","折返接刀","再撑五秒","船长行礼","吊表催眠","黑帽开航","铁钩船长","催眠反噬","水手迷路","秘密通话","铁钩船长·新装","怀表装下海"],"detail":{"i":24,"src":"/naiwa/detail/29.webp?v=fa036b137b05b48d"},"sheetCount":28},{"id":30,"name":"小说家","titles":["侦探趴查","灵感飞跃","档案压顶","笑到合书","侦探摊手","墨水偷笑","时间倒转","书中入梦","目击速写","翻页换位","句号坐骑","反查自己","换位截击","共鸣开溜","伏笔卡稿","旧版白描","旧版隐喻","伏笔抢修","地窖易主","换到友军","给个正脸","领结托腮","翻书沉思","福尔摩斯","笔尖卡壳","空白一页","当场吃书","福尔摩斯·新装","翻到自己"],"sheetCount":27},{"id":31,"name":"幻灯师","titles":["光斑定格","花片课堂","修机失败","吉他午休","捕光小跑","工装摆烂","观影笑趴","光片定身","加速破译","礼帽出片","影院烤肠","幻灯蹬车","离形连拍","开门抢秒","暂缓束缚","离形分步","胶卷疾行","机旁定格","锯后转点","改打普攻","笑早一步","礼帽执牌","摇动幻灯","于此岸赴宴","猫耳扫弦","礼帽看戏","光影比心","于此岸赴宴·新装","头顶放映室"],"sheetCount":27},{"id":32,"name":"拉拉队员","titles":["喇叭失声","竹灯托腮","电竞捧腹","赛场吃瓜","飞蝶回旋","晶矿小憩","灯下迷路","鼓舞起跑","节拍激励","花球拖地","扩音倒灌","应援爆米花","鼓舞脱力","振奋回转","绝地应援","低球疾跑","斜举振奋","并球踏拍","冲刺接窗","突然没电","原地起立","花球应援","向右加油","荧","花球开屏","花球顶顶","心动应援","荧·新装","花球长手"],"sheetCount":27},{"id":33,"name":"教授","titles":["掌心之谜","葡萄失守","末日急件","化石枕头","酒神摇摆","教授吃瓜","葡萄夜话","硬鳞反震","蜕鳞留礼","鳞片美甲","葡萄杠铃","今日标本","鳞皮挡弹","借鳞过关","毒性上头","两侧硬化","缩肩弹开","交臂蜕鳞","二次弹反","骗出空鳞","借鳞救场","鳞片观察","捧鳞回头","温泉煮酒","药水惹祸","卸货罢工","化石狂喜","温泉煮酒·新装","蜕下一小只"],"sheetCount":27},{"id":34,"name":"斗牛士","titles":["玫瑰飞吻","白马出征","星翼小憩","花下托腮","骑士捧腹","破晓远望","红布偷瓜","疾冲横扫","翻板留旗","牛角反客","斗篷晾衣","红毯寿司","压步护送","红布引敌","反向弹开","侧展蓄势","回扫击退","翻窗留布","雾刃擦边","谢幕太早","双人撤场","红巾立定","展布迎战","此在无栖","斗篷打结","斗牛谢幕","举旗迎昼","此在无栖·新装","红布打个结"],"sheetCount":27},{"id":35,"name":"机械师","titles":["齿轮听诊","糖果起飞","篮中偷睡","螺丝逃跑","甜蜜掉线","发条蹦跳","摇杆枕头","玩偶代修","倒地遥控","甲方玩偶","齿轮吐司","机械挠痒","椅上开门","玩偶挡刀","反向包扎","兔偶救椅","隔板反压","闪现垫背","两头开工","背后炸机","门神上岗","护目镜","调试遥控","小红帽","心锁罢工","兜帽吃瓜","糖霜比心","小红帽·新装","内置娃娃"],"sheetCount":27},{"id":36,"name":"画家","titles":["笔尖取景","金笔笑倒","画中冒头","瘫成调色盘","灵感开花","抓包墨手","趴地速写","画架谢幕","边跑边画","画出腹肌","骑笔扫地","颜料挤爆","盯脸默记","落笔疾行","暴露画踪","竖板速写","扶架嵌画","留架疾走","看画吃板","谢绝观展","椅边开展","举笔作画","抱板侧望","黄金比例","贝雷帽","墨羽摊手","金框照镜","画前驻足","黄金比例·新装","肚子调色盘"],"detail":{"i":23,"src":"/naiwa/detail/36.webp?v=d8a3cd34ec99ee0d"},"sheetCount":28},{"id":37,"name":"祭司","titles":["绿芽冒泡","金冠托腮","呼唤队友","门环卡肚","翻门扑街","两头为难","贴墙开门","跨越长门","门里偷瓜","角上晾袜","传送外卖","挤碎晕门","呼应搭桥","俯身触地","立足洞口","冲出短洞","大门接驳","隔洞挨刀","电话断线","羊角合十","托起门钥","摩根勒菲","搞错眼了","老师我反钻了","敲门问路","水晶角大笑","花环导航","双手合十","残影留门","摩根勒菲·新装","门之钥卡住了"],"sheetCount":29},{"id":38,"name":"记者","titles":["贴地独家","银匣惊魂","梦里自拍","王冠快门","相片雨","双手取景","梦游午休","洗出大瓜","幻影拍板","快门救援","镜头看我","快门吐纸","现场长焦","幻影挡击","定点曝光","快门引路","并肩加速","幻影压板","远程挡刀","奥菲去哪","撞墙罚站","单眼取景","举机跟拍","永恒","吃瓜现场","追着新闻跑","并肩提速","永恒·新装","小奥菲入镜"],"sheetCount":27},{"id":39,"name":"调酒师","titles":["摇到起飞","单手上菜","第一口太酸","青柠冲浪","花式抛瓶","碰个杯吧","泡泡破了","底酒冲刺","微醺回暖","桶里泡澡","倒吸青柠","冰块滑鞋","伤中慢调","递酒救急","惊醒断酒","斜举摇壶","递饮仰头","板前仰饮","滑步逃单","酒到人倒","追着送酒","举杯问好","摇杯调制","海盐特调","冰桶歇脚","瓶塞去哪","冰桶靠枕","海盐特调·新装","行走的小酒桶"],"sheetCount":27},{"id":40,"name":"魔术师","titles":["帽里有瓜","飞毯迟到","好运上门","致敬观众","神灯冒烟","彩带打结","纸牌滑步","原地留影","破影加速","帽子变我","失灵魔杖","魔毯卷饼","隐身翻窗","椅上替身","双人脱身","离机起杖","破烟脱身","压身转向","堵门收工","折返撞刀","真身开门","黑帽致礼","帽中兔","梅林","鸦羽打喷嚏","星光催眠","指尖悬杖","梅林·新装","帽里还有我"],"sheetCount":27},{"id":41,"name":"默剧艺人","titles":["悄悄踮脚","捞到星星","信件保密","推不动啦","一伞独舞","纸飞机出发","绊住脚啦","月下小憩","顺风造墙","落伞开场","雨只下里面","隐形玻璃门","伞是钓鱼竿","伞底蓄势","弹射落伞","横伞引风","举伞开场","转身脱场","送客起飞","抢错座位","凭空有板","默剧领结","扶伞表演","梦旅人","噤声的信","无声爆笑","伞击追兵","默莉奶黄","梦旅人·新装","穿错了伞"],"sheetCount":28},{"id":42,"name":"神童","titles":["花冠独奏","林中迷路","鞋里午睡","金叶指挥","泥球垒塔","一路带队","合奏谢幕","吹琴聚土","踩球越板","鼠来指挥","鞋车超载","土球孵芽","协力滚大","一击退敌","满尘鼠袭","直臂推球","滚球穿窗","屈膝下球","一球封路","挪步漏人","小球补尘","吹口琴","小鼠作伴","谎","花冠招手","粉耳偷笑","花香喷嚏","掌心晚餐","谎·新装","口琴二重奏"],"detail":{"i":23,"src":"/naiwa/detail/42.webp?v=ba91ee93374cb67e"},"sheetCount":28},{"id":43,"name":"作曲家","titles":["音叉试音","海月托腮","猎龙强音","铃铛笑场","急速调律","龙甲谢幕","节拍吃瓜","深海独奏","调律踏拍","肚皮独奏","音叉弹射","指挥泡面","谐律预警","换章提速","杂音穿行","扬手击叉","并肩赶超","离机回望","转角甩刀","压过头了","沉浸演奏","双手指挥","伸出音叉","猎龙者","水母催眠","跑调摊手","组曲破译","猎龙者·新装","肚皮节拍器"],"sheetCount":27},{"id":44,"name":"击球手","titles":["蛋糕偷吃","电竞扑球","护手托脸","糖球失衡","冲刺爆发","王冠捧腹","海风颠球","爆发出球","滑跪捡球","球棒煎蛋","自己是球","奶油接杀","爆发撞墙","翻窗疾走","碎球懊恼","爆发举棒","横扫命中","垂棒急追","一棒落地","墙角无解","抢球大战","肩头接球","横握球棒","熔岩蛋糕","蓄力开球","小小舵手","电竞打盹","熔岩蛋糕·新装","板球孵化中"],"sheetCount":27},{"id":45,"name":"勘探员","titles":["掷出磁环","幽火惊坐","假面邀舞","铁帽吸牢","引魂吃瓜","极性起跳","绿焰藏笑","异极牵引","同极撞晕","磁力大厨","矿灯生日","悬浮躺平","铁柜借速","极性相斥","校准干扰","过顶抛磁","同极接通","异极腾空","换位拍板","吸到脸上","弹回场内","帽檐敬礼","托起磁铁","引魂人","飞车风扇","迷路罗盘","假面倦了","引魂人·新装","磁铁吸饱了","挖矿前后"],"sheetCount":27},{"id":46,"name":"弓箭手","titles":["红卷满弓","鸭鸭蹦跳","光箭发呆","醉意摇弓","臂弩突袭","粉弓绊脚","星光滑翔","海上梦游","鸭靶笑翻","臂弩后跃","穿串神箭","反向吸盘","弓弦晾袜","核心眩晕","贴身截停","锁定胸口","臂弩弹离","单脚收势","顺路一箭","两箭上墙","帽檐逃生","举箭瞄准","拉弓满弦","Pinky","回身取箭","龙骨离弦","越台一箭","Pinky·新装","箭袋坐骑"],"sheetCount":27},{"id":47,"name":"杂技演员","titles":["雨燕听风","轮胎卡肚","顶球倒立","礼帽藏笑","轮胎冲浪","软帽落球","燕尾谢客","腾空落火","黏土翻滚","三球冰淇淋","礼帽反吞","滚筒上班","冰弹封窗","椅边补弹","投弹封技","黏土落点","背火提膝","侧身穿窗","黏住追兵","撞墙原地跳","还没开门","双球杂耍","抛球巡演","雨燕先生","三球巡演","球场发球","赛后吃瓜","黏土落点·初稿","背火提膝·初稿","侧身穿窗·初稿","雨燕先生·新装","三色爆弹扭蛋机"],"sheetCount":30},{"id":48,"name":"牛仔","titles":["羽帽致意","裁缝打结","警长巡逻","套索雪橇","午睡绳枕","量尺跳绳","铁帽失手","木桩吃瓜","铃铛转圈","飞索套板","飞向密码机","套索拉月","警长煎饼","气球救援","重板眩晕","扬索出手","屈身接人","背人跃下","秒钩截人","早了半拍","拐走救人位","扶帽牛仔","头顶抛索","国王的裁缝","警长笑倒","牛仔遛靴","飞跃追兵","国王的裁缝·新装","套索腰带"],"sheetCount":27},{"id":49,"name":"病患","titles":["笼里摘星","画框探身","钩爪理带","星轨旋舞","画展托腮","懒腰起身","护腕偷笑","越过薄墙","蹬墙反跳","钩爪捞面","晒干自己","钩索牵引","牵绊奔赴","加速解救","收膝贴墙","横身越栏","展臂飞冲","封窗照飞","一步卡脚","迎面拦截","绷带招手","试探钩爪","抱紧束带","星辰","探头张望","浴后小憩","金笼守夜","反抓娃娃","封窗照飞·初稿","一步卡脚·初稿","迎面拦截·初稿","星辰·新装","钩住自己"],"detail":{"i":23,"src":"/naiwa/detail/49.webp?v=7ef7a325b2b8e795"},"sheetCount":31},{"id":50,"name":"盲女","titles":["海风托腮","金糕笑翻","作诗卡壳","听见八卦","冰杖化啦","蛋糕失衡","海贝传声","回声探路","心眼速译","盲杖遛娃","回声爆米花","甜筒反客","隔墙回声","消失的脚印","卡窗救急","横杖蓄势","一杖听城","余音疾行","隔墙反绕","敲出邻居","安全机在哪","听声侧耳","白杖探路","黄金蛋糕","一杖惊醒","困得拄杖","诗人摊手","黄金蛋糕·新装","杖尖小向导"],"sheetCount":27},{"id":51,"name":"前锋","titles":["抢球飞扑","闪电吃瓜","蒸汽开锅","冰上漂移","撞晕瘫坐","蒸汽发车","冰球打盹","急转肩撞","飞身翻板","橄榄球孵蛋","充错气了","飞扑被粘","气球挣脱","雷霆下板","冰撞入墙","夹球切线","撞后回弹","脱力晃身","气球刚起","空地送一程","小石大功","调整头盔","冲撞起跑","“达阵”","铁臂炫耀","护球偷笑","闪电倒勾","火车头","橄榄球肚兜"],"sheetCount":27},{"id":52,"name":"古董商","titles":["云门飞跃","白泽捂笑","展卷迷路","将军点刺","玉箫枕梦","将军卸甲","卷中藏瓜","玉佩鉴宝","白泽独立","横扫截弹","旋箫疾行","机关泡泡箫","青花瓶成精","竹箫捞面","抡箫止戈","展臂平扫","云门出窗","贴箱补击","换我追你","一箫扫空气","止戈能开柜","箫尖问候","持箫迎战","白泽","转箫失手","撑箫翻墙","踏叶无痕","白泽·新装","箫里藏竹"],"sheetCount":27},{"id":53,"name":"气象学家","titles":["乘云冲浪","甲虫扑风","糖霜雨茶","倒吸柠檬","强风倒吹","柠檬躺平","星云杂耍","横风开路","暖雨疗愈","瓶里关的是我","云朵拧毛巾","龙卷棉花糖","云梯越障","地窖在这","摇瓶还原","甩瓶起风","屈膝乘云","伸掌接雨","吹断他的风","云上也中网","暖雨报地址","仰头观天","轻放风瓶","采风的仙灵","云枕午睡","暖雨洗头","茶杯失重","采风的仙灵·新装","瓶中小气候"],"sheetCount":27},{"id":54,"name":"飞行家","titles":["拧错方向","摸到星星","面包迫降","螺旋起舞","瞭望月亮","先歇一会","烤得正好","星翼谢幕","二段急拐","悬停气浪","喷气拖鞋","翅膀晾袜","飞越窗台","齿轮调优","颤手落板","腰后双喷","侧摆急切","仰首升墙","桥口假跳","窗框亲脸","再来三喷","飞行敬礼","背包点火","星空之翼","桨叶吹乱","准备弹射","背包骑我","星空之翼·新装","飞行器超重"],"sheetCount":27}];
 if(location.hash.startsWith('#results=')){
  let key=location.hash.slice(9);history.replaceState(null,'',location.pathname);return await results(key);
 }
 token=localStorage.getItem('nv24.token');
 if(!token||!/^[a-f0-9]{64}$/.test(token)){
  token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem('nv24.token',token)
 }
 const state=JSON.parse(localStorage.getItem('nv24.drafts')||'{}');seen=state.seen||{};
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
