{
const HD=window.HSK||{T:{},SEN:{},RD:{},DLG:{}};
const TOP={},W={};for(const l of [1,2,3,4]){TOP[l]=(HD.T[l]||[]).map((t,ti)=>({t:t.t,ws:t.w.split(';').map(x=>{const[h,p,m]=x.split('|');return{h,p,m,l,tp:ti}})}));W[l]=TOP[l].flatMap(t=>t.ws)}
const SEN=HD.SEN,RD=HD.RD;
const TONES=[["妈","mā","thanh 1","mẹ","M8 20 L92 20"],["麻","má","thanh 2","cây gai","M8 52 L92 14"],["马","mǎ","thanh 3","con ngựa","M8 32 Q40 66 60 58 T92 18"],["骂","mà","thanh 4","mắng","M8 12 L92 56"],["吗","ma","thanh nhẹ","(trợ từ hỏi)","M44 40 L56 40"]];
const TQ=[["妈麻马骂","mā má mǎ mà"],["八拔把爸","bā bá bǎ bà"],["汤糖躺烫","tāng táng tǎng tàng"],["衣姨椅意","yī yí yǐ yì"],["书熟鼠树","shū shú shǔ shù"],["飞肥匪费","fēi féi fěi fèi"]];
const INI=[["b","爸","như p (không bật hơi)"],["p","朋","p bật hơi"],["m","妈","như m"],["f","飞","như ph"],["d","大","như t"],["t","他","như th bật hơi"],["n","你","như n"],["l","老","như l"],["g","狗","như c/k"],["k","看","như kh bật hơi"],["h","好","như h, hơi khàn"],["j","家","như ch (môi dẹt)"],["q","去","như ch bật hơi"],["x","学","như x (môi dẹt)"],["zh","中","như tr, uốn lưỡi"],["ch","吃","tr uốn lưỡi, bật hơi"],["sh","是","như s, uốn lưỡi"],["r","人","như r nhẹ, uốn lưỡi"],["z","再","như ch đầu lưỡi"],["c","菜","ch đầu lưỡi, bật hơi"],["s","四","như x"],["y","一","như i/d"],["w","我","như u/o"]];
const IC={google:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>',spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',slow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const dstr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();

/* state */
const fresh=lv=>({lv:lv||1,box:{},due:{},xp:0,day:'',streak:0,today:0,les:{},test:{},best:{},gok:{},open:{},mute:false,hideBoard:false,wrong:{},hist:{},frz:0,testF:{}});
var READY=false,pushT=0;
let S=fresh(1);
try{const t=JSON.parse(localStorage.getItem('hanyu-v1')||'null');if(t)S=Object.assign(S,t)}catch(e){}
const save=()=>{try{localStorage.setItem('hanyu-v1',JSON.stringify(S))}catch(e){}if(READY){clearTimeout(pushT);pushT=setTimeout(pushNow,1500)}};
const dayN=d=>{if(!d)return null;const[a,b,c]=String(d).split('-').map(Number);return Math.round(new Date(a,b-1,c).getTime()/864e5)};
function streakNow(){if(!S.day)return 0;const gap=dayN(dstr(new Date()))-dayN(S.day);return gap<=1||gap-1<=(S.frz||0)?(S.streak||0):0}
/* XP + chuỗi ngày; băng giữ chuỗi (tặng mỗi 7 ngày, tối đa 2) tự dùng khi lỡ nghỉ */
function gain(n){const t=dstr(new Date());if(S.day!==t){const gap=S.day?dayN(t)-dayN(S.day):99,missN=gap-1;
    if(gap===1)S.streak=(S.streak||0)+1;
    else if(gap>1&&S.streak&&missN<=(S.frz||0)){S.frz-=missN;S.streak=(S.streak||0)+1;setTimeout(()=>toast(`Đã dùng ${missN} băng giữ chuỗi, chuỗi ${S.streak} ngày vẫn còn!`),500)}
    else S.streak=1;
    S.day=t;S.today=0;if(S.streak>1&&S.streak%7===0&&(S.frz||0)<2){S.frz=(S.frz||0)+1;setTimeout(()=>toast(`Chuỗi ${S.streak} ngày! Bạn nhận 1 băng giữ chuỗi (lỡ nghỉ 1 ngày không mất chuỗi)`),1400)}}
  S.xp+=n;S.today+=n;S.hist=S.hist||{};S.hist[t]=(S.hist[t]||0)+n;const cut=dayN(t)-120;for(const k in S.hist)if(dayN(k)<cut)delete S.hist[k];save();hdr()}
function hdr(){const t=dstr(new Date());$('cToday').textContent=S.day===t?S.today:0;$('cStreak').textContent=streakNow()}
let toastT;function toast(m){const t=$('toast');t.textContent=m;t.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('hide'),2600)}
const words=()=>W[S.lv];

/* audio */
let zh=null,tts=null,rate=0.85,zhList=[],voiceWarned=false;
const lv=()=>{try{const v=speechSynthesis.getVoices();zhList=v.filter(x=>/^(zh|cmn)/i.test(x.lang)&&!/HK|TW|yue/i.test(x.lang));if(!zhList.length)zhList=v.filter(x=>/^(zh|cmn)/i.test(x.lang));zh=(S.voice&&zhList.find(x=>x.name===S.voice))||zhList.find(x=>/zh[-_]CN/i.test(x.lang))||zhList[0]||null;if(typeof voiceUI==='function')voiceUI()}catch(e){}};
if('speechSynthesis' in window){lv();speechSynthesis.onvoiceschanged=lv}
window.claude?.use?.('tts').then(t=>{tts=t}).catch(()=>{});
function say(text,r){r=r||rate;text=text.replace(/\s+/g,'');
  if(zh){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=zh.lang||'zh-CN';u.voice=zh;u.rate=r;speechSynthesis.speak(u);return}catch(e){}}
  if(tts){tts.speak(text,{language:'zh-CN',rate:Math.max(.7,Math.min(1.5,r))}).catch(()=>toast('Chưa phát được âm thanh, thử lại sau giây lát'));return}
  if('speechSynthesis' in window){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=r;speechSynthesis.speak(u);if(!voiceWarned){voiceWarned=true;voiceHelp(true)}return}catch(e){}}
  voiceHelp(true)}
document.querySelectorAll('#fcSay,#spSay,#rdSay').forEach(b=>b.innerHTML=IC.spk+'Nghe');$('spSlow').innerHTML=IC.slow+'Nghe chậm';
$('tqPlay').innerHTML=IC.spk;$('lsPlay').innerHTML=IC.spk.replace('<svg','<svg style="width:52px;height:52px"');$('mic').innerHTML=IC.mic;

/* routing + level */
const SK=['phat-am','tu-vung','nghe','noi','doc','viet','hoi-thoai'],SK2=[...SK,'ngu-phap','bo-thu','kiem-tra'];
const VIEWS=['home','bai-hoc','ngu-phap','bo-thu','tro-choi','kiem-tra','ho-so',...SK];
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='home';VIEWS.forEach(x=>$('v-'+x).classList.toggle('hide',x!==v));const k=SK.includes(v)?'skill':v;document.querySelectorAll('#tabs a').forEach(a=>{if(a.dataset.v===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('sub').classList.toggle('hide',!SK2.includes(v));$('sub').dataset.x=SK.includes(v)?'0':'1';document.querySelectorAll('#sub a').forEach(a=>{if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const bk=SK2.includes(v)?'luyen':v;document.querySelectorAll('#bnav a').forEach(a=>{if(a.dataset.b===bk)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(v==='viet'){sizePad();if(wrS==='s')hwShow()}if(v==='home')home();if(v==='bai-hoc')pathRender();if(v==='ho-so')profRender();if(v!=='tro-choi')gamesStop();window.scrollTo(0,0)}
addEventListener('hashchange',route);
function setLv(l){S.lv=l;save();document.querySelectorAll('#lv button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===l));fcInit();lsNew();spIdx=0;spShow();rdPick();rdShow(0);wrInit();pyNew();orNew();home();pathRender();gRender(0);dlgStart();testHome();gamesStop();gameBest()}
$('lv').onclick=e=>{const b=e.target.closest('button');if(b)setLv(+b.dataset.l)};
function segs(id,fn){const g=$(id);g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset)}}

/* home */
function home(){let learned=0;$('bookRows').innerHTML=[1,2,3,4].map(l=>{const ws=W[l];let n=0;const cs=ws.map((w,i)=>{const b=S.box[w.h]||0;if(b>=2)n++;return `<button class="cell hz ${b>=2?'s2':b?'s1':''}" data-l="${l}" data-i="${i}" title="${esc(w.h+' · '+w.p+' · '+w.m)}">${esc(w.h[0])}</button>`}).join('');learned+=n;return `<div class="lvrow"><div class="lvlab"><b>HSK ${l}</b><small>${n} / ${ws.length} từ</small></div><div class="cells">${cs}</div></div>`}).join('');
  $('sLearn').textContent=learned;{const bs=document.getElementById('bookSum');if(bs)bs.textContent=learned+' / '+[1,2,3,4].reduce((a,l)=>a+W[l].length,0)+' từ đã nhớ · bấm để xem chi tiết từng chữ'}$('sXp').textContent=S.xp;$('sLv').textContent='HSK '+S.lv;const t=dstr(new Date()),td=S.day===t?S.today:0;const st=stages(S.lv),c=lvOpen(S.lv)?st.findIndex(n=>!nodeDone(n)):-2,nn=c>=0?st[c]:null;$('heroGo').textContent=c===-2?'Mở khóa HSK '+S.lv:c<0?'Thi ải cuối HSK '+S.lv:nn.type==='boss'?'Vượt ải chặng '+(nn.ti+1):'Học chặng '+(nn.ti+1)+' · bài '+(nn.i+1);$('heroGoA').href=c===-1?'#kiem-tra':'#bai-hoc';dash()}
$('bookRows').onclick=e=>{const c=e.target.closest('.cell');if(!c)return;if(+c.dataset.l!==S.lv)setLv(+c.dataset.l);fcMode='all';document.querySelectorAll('#fcMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==='all'));fcI=+c.dataset.i;fcShow();location.hash='tu-vung'};
function dash(){const lv=S.lv,st=stages(lv),c=lvOpen(lv)?st.findIndex(n=>!nodeDone(n)):-2,nn=c>=0?st[c]:null;
 const hr=new Date().getHours();$('hGreet').textContent=hr<11?'Chào buổi sáng':hr<14?'Chào buổi trưa':hr<18?'Chào buổi chiều':'Chào buổi tối';
 let nm='';try{nm=myName||''}catch(e){}$('hName').textContent=nm?nm.split(' ').slice(-1)[0]:'bạn';
 let g=0;try{g=gatesN()}catch(e){}$('sGates').textContent=g;$('sideLv').textContent='HSK '+lv+' · '+S.xp+' XP';$('kVoc').textContent=W[lv].length+' từ HSK '+lv;
 const ti=nn?nn.ti:Math.max(0,TOP[lv].length-1),tn=st.filter(n=>n.ti===ti),dn=tn.filter(nodeDone).length,pct=c===-2?0:c===-1?100:Math.round(dn/tn.length*100);
 $('cTag').textContent=c===-2?'Đang khóa':c===-1?'Ải cuối':'Chặng '+(ti+1);
 $('cTitle').textContent=c===-2?'HSK '+lv+' đang khóa':c===-1?'Ải cuối HSK '+lv:TOP[lv][ti].t;
 $('cSub').textContent=c===-2?'Thi thử HSK '+(lv-1)+' đạt từ 60% để mở':c===-1?'Bài thi thử tổng hợp cả cấp':'HSK '+lv+' · Chặng '+(ti+1)+' · '+(nn.type==='boss'?'Ải cuối chặng':'Bài '+(nn.i+1));
 $('cBar').style.width=pct+'%';$('cPct').textContent=pct+'%';$('cGoT').textContent=c<0?'Thi thử':dn?'Tiếp tục':'Bắt đầu';
 $('cGo').onclick=()=>{if(c>=0)return startLesson(lv,c);if(c===-2&&lv>1)setLv(lv-1);location.hash='kiem-tra'};
 const ls=tn.filter(n=>n.type==='les'),ld=ls.filter(nodeDone).length;
 if($('rwT')){$('rwT').innerHTML=c===-1?'Đã vượt mọi chặng, thi để nhận<b>dấu son HSK '+lv+'</b>':c===-2?'Mở khóa cấp này để nhận<b>dấu son HSK '+lv+'</b>':'Hoàn thành '+ls.length+' bài để mở<b>Ải chặng '+(ti+1)+'</b>';
 $('rwBar').style.width=(c===-1?100:ls.length?ld/ls.length*100:0)+'%';$('rwN').textContent=c===-1?'Xong':ld+' / '+ls.length}
 const now=new Date(),t=dstr(now),td=S.day===t?S.today:0,sk=streakNow();
 if($('gMsg')){$('gMsg').textContent=td>=50?'Tuyệt vời! 🎉':td>0?'Cố lên nào!':'Bắt đầu nào!';$('gSub').textContent=(td>=50?'Đã đạt mục tiêu hôm nay':'Còn '+(50-td)+' XP nữa')+(sk?' · chuỗi '+sk+' ngày':'');
 const act=new Set();if(sk&&S.day){const[a,b,d]=String(S.day).split('-').map(Number);for(let k=0;k<Math.min(sk,7);k++)act.add(dstr(new Date(a,b-1,d-k)))}
 const dow=(now.getDay()+6)%7;$('wk').innerHTML=['T2','T3','T4','T5','T6','T7','CN'].map((n,i)=>{const d=dstr(new Date(now.getFullYear(),now.getMonth(),now.getDate()-dow+i));return `<span class="${act.has(d)?'on':''} ${i===dow?'td':''}"><i></i>${n}</span>`}).join('')}
 const NW=[0,150,300,600,1200];$('hskR').innerHTML=[1,2,3,4].map(l=>`<button data-hl="${l}" class="${l===lv?'on':''} ${lvPassed(l)?'ps':lvOpen(l)?'':'lk'}"><span class="sl">${['','一','二','三','四'][l]}</span><span><b>HSK ${l}</b><small>${NW[l]} từ · ${lvPassed(l)?'Đã vượt':lvOpen(l)?'Đang mở':'Đang khóa'}</small></span></button>`).join('');
 miniBoard()}
$('hskR').onclick=e=>{const b=e.target.closest('[data-hl]');if(b){setLv(+b.dataset.hl);location.hash='bai-hoc'}};
async function miniBoard(){const el=$('miniBoard');if(!el)return;let rows=[],ok=false,uid=null,nm='';try{rows=boardRows;ok=READY;uid=UID;nm=myName||''}catch(e){}
 const row=(r,i,n)=>`<div class="lr ${r.id===uid?'me':''}"><span class="rk ${i<3?'r'+(i+1):''}">${i+1}</span><span class="av">${esc((n||'H')[0].toUpperCase())}</span><span class="nm">${r.id===uid?'Bạn':esc(n||'Học viên')}</span><span class="xp">${r.xp} XP</span></div>`;
 if(!ok||!rows.length){el.innerHTML=row({id:uid,xp:S.xp},0,nm||'B')+`<p>${ok?'Học một bài để ghi tên lên bảng!':'Đăng nhập để so tài cùng bạn học.'}</p>`;return}
 const mi=rows.findIndex(r=>r.id===uid),pick=rows.slice(0,5).map((r,i)=>[r,i]);if(mi>=5)pick.push([rows[mi],mi]);
 let ps={};const need=pick.filter(p=>!p[0].name).map(p=>p[0].id);if(need.length&&BK)try{ps=await BK.names(need)}catch(e){}
 el.innerHTML=pick.map(([r,i])=>row(r,i,r.name||(ps[r.id]&&ps[r.id].name))).join('')}
$('topS').onsubmit=e=>{e.preventDefault();const q=$('topQ').value.trim();if(!q)return;const ql=q.toLowerCase(),sq=strip(q);
 const hit=l=>W[l].some(w=>w.h.includes(q)||(sq&&strip(w.p).includes(sq))||w.m.toLowerCase().includes(ql));
 if(!hit(S.lv)){const l=[1,2,3,4].find(hit);if(l)setLv(l)}$('wlQ').value=q;location.hash='tu-vung';wl()};

/* pronunciation */
$('tones').innerHTML=TONES.map(t=>`<button class="tone" data-h="${t[0]}"><svg viewBox="0 0 100 70" aria-hidden="true"><g stroke="var(--line)" stroke-width="1">${[12,24,36,48,60].map(y=>`<line x1="0" x2="100" y1="${y}" y2="${y}"/>`).join('')}</g><path d="${t[4]}" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round"/></svg><span class="hz">${t[0]}</span><b>${t[1]}</b><small>${t[2]}<br>${t[3]}</small></button>`).join('');
$('tones').onclick=e=>{const b=e.target.closest('.tone');if(b)say(b.dataset.h,.7)};
$('ini').innerHTML=INI.map(i=>`<button data-h="${i[1]}"><b>${i[0]}</b><span class="hz">${i[1]}</span><small>${i[2]}</small></button>`).join('');
$('ini').onclick=e=>{const b=e.target.closest('button');if(b)say(b.dataset.h,.7)};
let tq,tqOk=0,tqN=0,tqDone;
function tqNew(){clearTimeout(AT);const s=pick(TQ),k=Math.random()*4|0;tq={c:[...s[0]][k],k,py:s[1].split(' ')};tqDone=false;$('tqFb').textContent='';$('tqOpts').innerHTML=tq.py.map((p,i)=>`<button class="opt" data-i="${i}">Thanh ${i+1} · ${p}</button>`).join('')}
$('tqPlay').onclick=()=>say(tq.c,.75);
$('tqOpts').onclick=e=>{const b=e.target.closest('.opt');if(!b||tqDone)return;tqDone=true;tqN++;const i=+b.dataset.i,ok=i===tq.k;if(ok){tqOk++;gain(2)}rnd('phat-am',ok);b.classList.add(ok?'ok':'no');$('tqOpts').children[tq.k].classList.add('ok');$('tqFb').className='fb '+(ok?'ok':'no');$('tqFb').innerHTML=(ok?'Chính xác! ':'Chưa đúng. ')+`Đó là <span class="hz">${tq.c}</span> ${tq.py[tq.k]}`;$('tqScore').textContent=tqOk+' / '+tqN;autoNext(()=>$('tqNext').click(),ok)};
$('tqNext').onclick=()=>{tqNew();say(tq.c,.75)};

/* flashcards (Leitner: box 0-5, due in days) */
const GAP=[0,1,2,4,8,16];let fcMode='due',fcI=0,fcQ=[];
const today0=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
function fcInit(){fcQ=fcMode==='wrong'?wrongList():fcMode==='due'?words().filter(w=>!S.due[w.h]||S.due[w.h]<=Date.now()).sort((a,b)=>(S.box[a.h]||0)-(S.box[b.h]||0)):words().slice();fcI=0;fcShow()}
function fcCur(){return fcMode!=='all'?fcQ[fcI%Math.max(1,fcQ.length)]:words()[fcI%words().length]}
function fcShow(){const w=fcCur();$('fc').classList.remove('flip');if(!w){const wr=fcMode==='wrong';$('fcH').textContent=wr?'好':'完';$('fcH2').textContent='';$('fcP').textContent='';$('fcM').textContent=wr?'Sổ từ sai đang trống!':'Hôm nay đã ôn xong!';$('fcCount').textContent=wr?'Từ nào bạn làm sai sẽ được ghi vào sổ để ôn lại.':'Chuyển sang "Lần lượt" để xem lại toàn bộ.';wl();return}
  $('fcH').textContent=w.h;$('fcH2').textContent=w.h;$('fcP').textContent=w.p;$('fcM').textContent=w.m;const b=S.box[w.h]||0;$('fcBox').textContent=b?'Hộp nhớ '+b+' / 5':'Từ mới';
  $('fcCount').textContent=fcMode==='wrong'?`Sổ từ sai: còn ${fcQ.length} từ`:fcMode==='due'?`Còn ${fcQ.length} thẻ cần ôn`:`Thẻ ${fcI%words().length+1} / ${words().length}`;wl()}
const flip=()=>{$('fc').classList.toggle('flip');if($('fc').classList.contains('flip'))say(fcCur()?.h||'')};
$('fcin').onclick=flip;$('fcin').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}};
$('fcSay').onclick=()=>{const w=fcCur();if(w)say(w.h)};$('fcDet').onclick=()=>{const w=fcCur();if(w)wordDetail(w.h)};
function grade(ok){const w=fcCur();if(!w)return;rnd('tu-vung',ok);let b=S.box[w.h]||0;b=ok?Math.min(5,b+1):Math.max(1,b>1?1:b||1);S.box[w.h]=b;S.due[w.h]=ok?today0()+GAP[b]*864e5:0;if(!ok)miss(w);else if(fcMode==='wrong'&&S.wrong&&S.wrong[w.h]){S.wrong[w.h]=S.wrong[w.h]>1?S.wrong[w.h]-1:0;if(!S.wrong[w.h])delete S.wrong[w.h]}if(ok)gain(3);else save();
  if(fcMode!=='all'){fcQ.splice(fcI%fcQ.length,1);if(!ok)fcQ.splice(Math.min(fcQ.length,(fcI%Math.max(1,fcQ.length))+3),0,w)}else fcI++;fcShow()}
$('fcYes').onclick=()=>grade(true);$('fcNo').onclick=()=>grade(false);
segs('fcMode',d=>{fcMode=d.m;fcInit()});
function wl(){const q=$('wlQ').value.trim().toLowerCase();const nq=strip(q);const cur=fcCur();$('wlTitle').textContent=`Danh sách từ HSK ${S.lv}`;
  $('wl').innerHTML=words().map((w,i)=>({w,i})).filter(({w})=>!q||w.h.includes(q)||(nq&&strip(w.p).includes(nq))||w.m.toLowerCase().includes(q)).map(({w,i})=>`<button class="wi ${(S.box[w.h]||0)>=2?'s2':''} ${cur===w?'cur':''}" data-i="${i}"><span class="hz">${esc(w.h)}</span><b style="font-size:14px">${esc(w.p)}</b><small>${esc(w.m)}</small></button>`).join('')||'<p class="muted">Không tìm thấy từ nào.</p>'}
$('wlQ').oninput=wl;
$('wl').onclick=e=>{const b=e.target.closest('.wi');if(!b)return;fcMode='all';document.querySelectorAll('#fcMode button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m==='all'));fcI=+b.dataset.i;fcShow();say(words()[fcI].h);$('fc').scrollIntoView({block:'nearest'})};

/* listening */
let lsM='x',ls,lsOk=0,lsN=0,lsDone;
function lsNew(){clearTimeout(AT);lsDone=false;$('lsFb').textContent='';$('lsReveal').textContent='';const m=lsM==='x'?pick(['w','w','h','s','d']):lsM;
  if(m==='h'){const w=pick(words());const o=mc(w,words(),'h');ls={say:w.h,ans:w,o,rev:`<b style="color:var(--red)">${esc(w.p)}</b><br>${esc(w.m)}`};$('lsQ').textContent='Bạn vừa nghe chữ nào?';$('lsOpts').innerHTML=o.map((x,i)=>`<button class="opt hz" data-i="${i}" style="font-size:26px">${esc(x.h)}</button>`).join('');return}
  if(m==='d'){const w=pick(words());ls={say:w.h,ans:w,o:[],rev:`<span class="hz" style="font-size:44px;color:var(--ink)">${esc(w.h)}</span><br><b style="color:var(--red)">${esc(w.p)}</b> · ${esc(w.m)}`};$('lsQ').textContent='Chính tả: nghe rồi gõ pinyin';$('lsOpts').innerHTML=`<form id="lsF" class="lsf"><input id="lsIn" class="pyin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ không dấu, ví dụ: xiexie"><button class="btn p">Kiểm tra</button></form>`;
    $('lsF').onsubmit=e=>{e.preventDefault();if(lsDone)return;const v=$('lsIn').value;if(!v.trim())return;lsDone=true;lsN++;const ok=strip(v).replace(/[0-9]/g,'').replace(/v/g,'u')===strip(w.p).replace(/v/g,'u');if(ok){lsOk++;gain(6)}else miss(w);rnd('nghe',ok);$('lsIn').classList.add(ok?'ok':'no');$('lsFb').className='fb '+(ok?'ok':'no');$('lsFb').textContent=ok?'Chính xác!':'Chưa đúng, xem đáp án bên trái.';$('lsReveal').innerHTML=ls.rev;$('lsScore').textContent=`Đúng ${lsOk} / ${lsN}`;autoNext(()=>$('lsNext').click(),ok)};return}
  if(m==='w'){const w=pick(words());const o=shuf([w,...shuf(words().filter(x=>x!==w)).slice(0,3)]);ls={say:w.h,ans:w,o,rev:`<span class="hz" style="font-size:44px;color:var(--ink)">${esc(w.h)}</span><br><b style="color:var(--red)">${esc(w.p)}</b>`};$('lsQ').textContent='Từ vừa nghe có nghĩa là gì?';$('lsOpts').innerHTML=o.map((x,i)=>`<button class="opt" data-i="${i}">${esc(x.m)}</button>`).join('')}
  else{const ss=SEN[S.lv];const s=pick(ss);const o=shuf([s,...shuf(ss.filter(x=>x!==s)).slice(0,3)]);ls={say:s[0],ans:s,o,rev:`<b style="color:var(--red)">${esc(s[1])}</b><br>${esc(s[2])}`};$('lsQ').textContent='Bạn vừa nghe câu nào?';$('lsOpts').innerHTML=o.map((x,i)=>`<button class="opt" data-i="${i}"><span class="hz">${esc(x[0].replace(/ /g,''))}</span></button>`).join('')}}
$('lsPlay').onclick=()=>say(ls.say,rate);
$('lsOpts').onclick=e=>{const b=e.target.closest('.opt');if(!ls.o.length)return;if(!b||lsDone)return;lsDone=true;lsN++;const i=+b.dataset.i,ok=ls.o[i]===ls.ans;if(ok){lsOk++;gain(5)}else if(ls.ans&&ls.ans.h)miss(ls.ans);rnd('nghe',ok);b.classList.add(ok?'ok':'no');$('lsOpts').children[ls.o.indexOf(ls.ans)].classList.add('ok');$('lsFb').className='fb '+(ok?'ok':'no');$('lsFb').textContent=ok?'Chính xác!':'Chưa đúng, nghe lại một lần nữa nhé.';$('lsReveal').innerHTML=ls.rev;$('lsScore').textContent=`Đúng ${lsOk} / ${lsN}`;autoNext(()=>$('lsNext').click(),ok)};
$('lsNext').onclick=()=>{lsNew();say(ls.say,rate)};
segs('lsMode',d=>{lsM=d.m;lsNew()});segs('lsRate',d=>{rate=+d.r});

/* speaking */
let spM='w',spIdx=0,dict=null,heard='',part='';
const spList=()=>spM==='w'?words().map(w=>[w.h,w.p,w.m]):SEN[S.lv].map(s=>[s[0].replace(/ /g,''),s[1],s[2]]);
function spShow(){const l=spList();const it=l[(spIdx%l.length+l.length)%l.length];$('spH').textContent=it[0];$('spP').textContent=it[1];$('spM').textContent=it[2];heard='';part='';$('heard').textContent='';$('spBar').style.width='0';$('spPct').textContent=''}
const spCur=()=>{const l=spList();return l[(spIdx%l.length+l.length)%l.length]};
$('spSay').onclick=()=>say(spCur()[0],.85);$('spSlow').onclick=()=>say(spCur()[0],.55);
$('spPrev').onclick=()=>{spIdx--;spShow()};$('spNext').onclick=()=>{spIdx++;spShow()};
segs('spMode',d=>{spM=d.m;spIdx=0;spShow()});
function lcs(a,b){const m=Array(b.length+1).fill(0);for(const x of a){let p=0;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=x===b[j-1]?p+1:Math.max(m[j],m[j-1]);p=t}}return m[b.length]}
function judge(){const tgt=[...spCur()[0].replace(/[^一-鿿]/g,'')];const got=[...(heard+part).replace(/[^一-鿿]/g,'')];
  if(!(heard+part).trim()){$('micSt').textContent='Chưa nghe thấy gì, thử lại nhé';return}
  if(!got.length){$('heard').textContent=heard+part;$('micSt').textContent='Máy chưa nhận ra chữ Hán, hãy nói chậm và rõ hơn hoặc tự đánh giá';return}
  const pct=Math.round(lcs(tgt,got)/Math.max(tgt.length,got.length)*100);const set=new Set(got);
  $('heard').innerHTML=tgt.map(c=>`<span class="${set.has(c)?'g':'r'}">${esc(c)}</span>`).join('');
  $('spBar').style.width=pct+'%';$('spPct').textContent=`Khớp ${pct}% · máy nghe thấy: ${got.join('')}`;$('micSt').textContent=pct>=80?'Rất tốt!':pct>=50?'Khá rồi, chú ý chữ màu đỏ':'Nghe mẫu và thử lại nhé';if(pct>=80)gain(5)}
function bindDict(d){dict=d;if(!d)return;d.onPartial(({text})=>{part=text;$('heard').textContent=heard+part});d.onFinal(({text})=>{heard+=text;part='';$('heard').textContent=heard});d.onState(({state})=>{const on=state==='listening';$('mic').classList.toggle('on',on);$('micSt').textContent=on?'Đang nghe… bấm lần nữa để dừng':$('micSt').textContent;if(!on)judge()})}
/* Nhận giọng nói: dùng dịch vụ của Claude nếu có, nếu không thì dùng Web Speech API của trình duyệt (Chrome, Edge, Safari) */
function webDict(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;let r=null;const cb={p:()=>{},f:()=>{},s:()=>{}};
  return{onPartial(f){cb.p=f},onFinal(f){cb.f=f},onState(f){cb.s=f},
   start(){return new Promise((res,rej)=>{try{r=new SR();r.lang='zh-CN';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;let started=false;
     r.onstart=()=>{started=true;cb.s({state:'listening'});res()};
     r.onresult=e=>{let fin='',mid='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else mid+=t}if(fin)cb.f({text:fin});cb.p({text:mid})};
     r.onerror=e=>{const code=/not-allowed|service-not-allowed/.test(e.error)?'not_granted':e.error;if(!started)rej({code});else if(code==='not_granted')$('micSt').textContent='Bạn chưa cho phép micro. Hãy nói theo mẫu và tự đánh giá.'};
     r.onend=()=>cb.s({state:'idle'});r.start()}catch(e){rej(e)}})},
   stop(){try{r&&r.stop()}catch(e){}return Promise.resolve()}}}
if(window.claude&&window.claude.use)window.claude.use('dictation').then(d=>bindDict(d||webDict())).catch(()=>bindDict(webDict()));else bindDict(webDict());
let micOn=false;
$('mic').onclick=()=>{if(!dict){$('micSt').textContent='Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy mở bằng Chrome, Edge hoặc Safari mới, hoặc nói to theo mẫu rồi tự đánh giá bên dưới.';return}
  if($('mic').classList.contains('on')){dict.stop().catch(()=>{});return}heard='';part='';$('heard').textContent='';
  dict.start().catch(e=>{$('micSt').textContent=e&&e.code==='not_granted'?'Bạn chưa cho phép micro. Hãy nói theo mẫu và tự đánh giá.':'Không bật được micro, thử lại nhé'})};
document.querySelectorAll('[data-sr]').forEach(b=>b.onclick=()=>{const v=+b.dataset.sr;rnd('noi',v>=1);gain(v+1);toast(v===2?'Tuyệt vời! Sang câu tiếp':v?'Tốt! Luyện thêm một lần nữa nhé':'Không sao, nghe chậm rồi nói lại');if(v===2){spIdx++;spShow()}});

/* reading */
let rdI=0,rdAns={};
function rdPick(){$('rdPick').innerHTML=RD[S.lv].map((r,i)=>`<button data-i="${i}" aria-pressed="${i===rdI}">Bài ${i+1}</button>`).join('')}
segs('rdPick',d=>rdShow(+d.i));
function rdShow(i){rdI=i;rdAns={};const r=RD[S.lv][i];document.querySelectorAll('#rdPick button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));
  $('rdT').textContent=r.t;const vs=words().concat(...Object.values(W)).sort((a,b)=>b.h.length-a.h.length);let out='',s=r.z;const pq=pyQueue(r.z,r.p);
  while(s){const w=vs.find(v=>s.startsWith(v.h));if(w){out+=`<span class="w" data-h="${esc(w.h)}" title="${esc(w.p+' · '+w.m)}">${[...w.h].map(c=>rubyCh(c,pq)).join('')}</span>`;s=s.slice(w.h.length)}else{out+=rubyCh(s[0],pq);s=s.slice(1)}}
  $('rdText').innerHTML=out;$('rdText').classList.toggle('rb',rbOn());$('rdTRb').setAttribute('aria-pressed',rbOn());$('rdPy').textContent=r.p;$('rdVn').textContent=r.v;$('rdFb').textContent='';
  $('rdQs').innerHTML=r.q.map((q,qi)=>`<div class="q"><b class="hz">${esc(q[0])}</b><small>${esc(q[1])}</small><div class="pick">${shuf(q[2].map((o,oi)=>({o,oi}))).map(x=>`<button class="opt hz" data-q="${qi}" data-o="${x.oi}">${esc(x.o)}</button>`).join('')}</div></div>`).join('')}
$('rdText').onclick=e=>{const w=e.target.closest('.w');if(w)wordDetail(w.dataset.h)};
$('rdQs').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;const q=+b.dataset.q;if(q in rdAns)return;const ok=b.dataset.o==='0';rdAns[q]=ok;rnd('doc',ok);b.classList.add(ok?'ok':'no');if(!ok)b.parentNode.querySelector('[data-o="0"]').classList.add('ok');if(ok)gain(5);
  const n=RD[S.lv][rdI].q.length;if(Object.keys(rdAns).length===n){const c=Object.values(rdAns).filter(Boolean).length;$('rdFb').className='fb '+(c===n?'ok':'no');$('rdFb').textContent=`Bạn đúng ${c}/${n} câu. `+(c===n?'Xuất sắc!':'Bật bản dịch để xem lại nhé.')}};
const tg=(b,el)=>{$(b).onclick=()=>{const on=$(el).classList.toggle('hide');$(b).setAttribute('aria-pressed',!on)}};tg('rdTPy','rdPy');tg('rdTVn','rdVn');
const rbOn=()=>S.rb==null?S.lv<=2:S.rb;
$('rdTRb').onclick=()=>{S.rb=!rbOn();save();$('rdText').classList.toggle('rb',rbOn());$('rdTRb').setAttribute('aria-pressed',rbOn())};
$('rdSay').onclick=()=>say(RD[S.lv][rdI].z,.8);

/* writing: trace */
const cv=$('pad'),cx=cv.getContext('2d');let strokes=[],cur=null,wrChars=[],wrI=0;
function wrInit(){const seen=new Set();wrChars=[];words().forEach(w=>[...w.h].forEach(c=>{if(!seen.has(c)){seen.add(c);wrChars.push({c,w})}}));wrI=0;wrShow()}
let wrT=0;function wrShow(){wrT=0;const it=wrChars[wrI%wrChars.length];$('wrC').textContent=it.c;$('wrP').textContent=it.w.p;$('wrM').innerHTML=`trong <button class="lnk hz" data-wd="${esc(it.w.h)}">${esc(it.w.h)}</button> · ${esc(it.w.m)}`;$('ghost').textContent=it.c;strokes=[];redraw();$('wrFb').textContent='';if(wrS==='s'&&!$('v-viet').classList.contains('hide'))hwShow()}
/* viết theo nét: Hanzi Writer chấm từng nét và thứ tự nét */
let wrS=S.wrS||'s',HWr=null,hwChar='';
function setWrS(m,quiet){wrS=m;S.wrS=m;save();document.querySelectorAll('#wrSub button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('padbox').classList.toggle('hide',m==='s');$('hwbox').classList.toggle('hide',m!=='s');document.querySelectorAll('.wf').forEach(b=>b.classList.toggle('hide',m==='s'));document.querySelectorAll('.ws').forEach(b=>b.classList.toggle('hide',m!=='s'));$('wrFb').textContent='';if(quiet)return;if(m==='s')hwShow();else sizePad()}
function hwShow(){const it=wrChars[wrI%wrChars.length],box=$('hwbox');if(!it)return;hwChar=it.c;HWr=null;box.querySelectorAll('.hwt').forEach(e=>e.remove());const t=document.createElement('div');t.className='hwt';box.appendChild(t);const size=Math.min(380,box.clientWidth||300);
  $('wrFb').className='fb';$('wrFb').textContent='Đang tải nét chữ…';
  hwLoad().then(HW=>{if(hwChar!==it.c||!t.isConnected)return;HWr=HW.create(t,it.c,hwOpts(size,{showCharacter:false,showOutline:S.hwOut!==false,onLoadCharDataSuccess:()=>{if($('wrFb').textContent==='Đang tải nét chữ…')$('wrFb').textContent=''},onLoadCharDataError:()=>{$('wrFb').className='fb no';$('wrFb').textContent='Chưa tải được nét của chữ này (cần mạng). Hãy thử Viết tự do.'}}));hwQuiz()})
  .catch(()=>{const keep=S.wrS;setWrS('f');S.wrS=keep;save();$('wrFb').className='fb no';$('wrFb').textContent='Không tải được dữ liệu nét chữ (cần mạng), đã chuyển sang Viết tự do.'})}
function hwQuiz(){if(!HWr)return;HWr.hideCharacter();HWr.quiz({onMistake:()=>beep('no'),onComplete:({totalMistakes:m})=>{const ok=m<=2;$('wrFb').className='fb '+(ok?'ok':'no');$('wrFb').textContent=m===0?'Hoàn hảo! Đúng hết nét và thứ tự nét.':ok?`Tốt lắm! Sai ${m} nét.`:`Sai ${m} nét. Bấm "Xem mẫu" rồi viết lại nhé.`;if(ok){gain(5);beep('ok')}if(!wrT){wrT=1;rnd('viet',ok);if(!ok)miss(wrChars[wrI%wrChars.length].w)}}})}
$('wrSub').onclick=e=>{const b=e.target.closest('button');if(b)setWrS(b.dataset.m)};
$('hwAnim').onclick=()=>{if(!HWr)return;HWr.cancelQuiz();HWr.animateCharacter({onComplete:()=>setTimeout(hwQuiz,500)});say(hwChar)};
$('hwRe').onclick=()=>{if(HWr){HWr.cancelQuiz();$('wrFb').textContent='';hwQuiz()}};
$('hwOut').onclick=()=>{S.hwOut=S.hwOut===false;save();if(HWr){S.hwOut===false?HWr.hideOutline():HWr.showOutline()}$('hwOut').textContent=S.hwOut===false?'Hiện khung mờ':'Ẩn khung mờ'};
function sizePad(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;$('ghost').style.fontSize=r.width*.82+'px';redraw()}
const padRO=new ResizeObserver(sizePad);padRO.observe($('padbox'));
function inkCol(){return getComputedStyle(document.body).color}
function drawS(c,list,w,col){c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;for(const s of list){c.beginPath();s.forEach((p,i)=>i?c.lineTo(p[0]*c.canvas.width,p[1]*c.canvas.height):c.moveTo(p[0]*c.canvas.width,p[1]*c.canvas.height));if(s.length===1)c.lineTo(s[0][0]*c.canvas.width+.1,s[0][1]*c.canvas.height);c.stroke()}}
function redraw(){cx.clearRect(0,0,cv.width,cv.height);drawS(cx,strokes,cv.width*.045,inkCol())}
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cur=[pt(e)];strokes.push(cur);redraw()};
cv.onpointermove=e=>{if(!cur)return;cur.push(pt(e));redraw()};
cv.onpointerup=cv.onpointercancel=()=>{cur=null};
$('wrUndo').onclick=()=>{strokes.pop();redraw()};$('wrClr').onclick=()=>{strokes=[];redraw();$('wrFb').textContent=''};
$('wrGh').onclick=()=>{const g=$('ghost');const hid=g.classList.toggle('hide');$('wrGh').textContent=hid?'Hiện chữ mờ':'Ẩn chữ mờ'};
$('wrNext').onclick=()=>{wrI++;wrShow();say($('wrC').textContent)};
$('wrChk').onclick=async()=>{if(!strokes.length){$('wrFb').className='fb no';$('wrFb').textContent='Hãy viết chữ vào ô trước nhé';return}
  const ch=$('wrC').textContent,N=160;try{await document.fonts.load(`500 100px "Noto Sans SC"`,ch)}catch(e){}
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c.getContext('2d')};
  const g=mk();g.font=`500 ${N*.82}px "Noto Sans SC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(ch,N/2,N/2+N*.02);
  const gt=mk();gt.font=g.font;gt.textAlign='center';gt.textBaseline='middle';gt.fillStyle='#000';gt.strokeStyle='#000';gt.lineWidth=N*.07;gt.lineJoin='round';gt.fillText(ch,N/2,N/2+N*.02);gt.strokeText(ch,N/2,N/2+N*.02);
  const u=mk();drawS(u,strokes,N*.045,'#000');const ut=mk();drawS(ut,strokes,N*.11,'#000');
  const A=c=>c.getImageData(0,0,N,N).data;const G=A(g),GT=A(gt),U=A(u),UT=A(ut);let ui=0,uin=0,gi=0,gin=0;
  for(let i=3;i<G.length;i+=4){if(U[i]>40){ui++;if(GT[i]>40)uin++}if(G[i]>40){gi++;if(UT[i]>40)gin++}}
  const P=ui?uin/ui:0,R=gi?gin/gi:0,sc=P+R?Math.round(200*P*R/(P+R)):0;
  $('wrFb').className='fb '+(sc>=60?'ok':'no');$('wrFb').textContent=`Độ khớp ước lượng: ${sc}% · `+(sc>=75?'Rất đẹp!':sc>=60?'Tốt, viết thêm lần nữa không có chữ mờ nhé':R<.5?'Còn thiếu nét, xem lại hình chữ':'Nét lệch ra ngoài, viết gọn vào ô hơn');if(sc>=60)gain(5);if(!wrT){wrT=1;rnd('viet',sc>=60)}};

/* writing: pinyin */
const strip=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v').toLowerCase().replace(/[^a-z0-9]/g,'');
const TM={'̄':1,'́':2,'̌':3,'̀':4};
const toneSeq=p=>[...p.normalize('NFD')].map(c=>TM[c]||'').join('');
let pyW,pyT=0;function pyNew(){clearTimeout(AT);pyT=0;pyW=pick(words());$('pyH').textContent=pyW.h;$('pyM').textContent=pyW.m;$('pyIn').value='';$('pyFb').textContent=''}
$('pyF').onsubmit=e=>{e.preventDefault();const v=$('pyIn').value.trim();if(!v)return;const base=strip(pyW.p).replace(/u(?=e?$)/,'u');const vin=v.toLowerCase().replace(/[^a-zü0-9]/g,'').replace(/ü/g,'v');const noNum=vin.replace(/[0-9]/g,'');
  const ok=noNum===strip(pyW.p)||noNum.replace(/v/g,'u')===strip(pyW.p).replace(/v/g,'u');
  if(!pyT){pyT=1;if(!ok)miss(pyW);rnd('viet',ok&&!(/[0-9]/.test(vin)&&toneSeq(pyW.p)!==vin.replace(/[^1-4]/g,'')))}if(!ok){$('pyFb').className='fb no';$('pyFb').textContent='Chưa đúng, thử lại hoặc bấm Gợi ý';return}
  if(/[0-9]/.test(vin)){const want=toneSeq(pyW.p);const got=vin.replace(/[^1-4]/g,'');if(want!==got){$('pyFb').className='fb no';$('pyFb').textContent=`Đúng âm nhưng sai thanh: đáp án là ${pyW.p}`;gain(2);return}}
  $('pyFb').className='fb ok';$('pyFb').textContent=`Chính xác! ${pyW.p}`;gain(5);say(pyW.h);autoNext(pyNew,true)};
$('pyHint').onclick=()=>{$('pyFb').className='fb';$('pyFb').textContent='Gợi ý: '+pyW.p[0]+pyW.p.slice(1).replace(/[^\s']/g,'·');say(pyW.h)};
$('pyNext').onclick=pyNew;

/* writing: order */
let orS,orA=[],orB=[],orT=0;
function orNew(){clearTimeout(AT);orT=0;orS=pick(SEN[S.lv]);const t=orS[0].split(' ').map((x,i)=>({x,i}));orB=shuf(t);if(orB.every((v,i)=>v.i===i)&&t.length>1)orB.reverse();orA=[];$('orM').textContent='Nghĩa: '+orS[2];$('orFb').textContent='';orRender()}
function orRender(){$('orLine').innerHTML=orA.map((t,k)=>`<button class="tok" data-a="${k}">${esc(t.x)}</button>`).join('');$('orBank').innerHTML=orB.map((t,k)=>`<button class="tok" data-b="${k}">${esc(t.x)}</button>`).join('')}
$('orBank').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;orA.push(orB.splice(+b.dataset.b,1)[0]);orRender()};
$('orLine').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;orB.push(orA.splice(+b.dataset.a,1)[0]);orRender()};
$('orReset').onclick=()=>{orB=orB.concat(orA);orA=[];orRender();$('orFb').textContent=''};
$('orChk').onclick=()=>{if(orB.length){$('orFb').className='fb no';$('orFb').textContent='Hãy dùng hết các từ';return}const ok=orA.map(t=>t.x).join('')===orS[0].replace(/ /g,'');if(!orT){orT=1;rnd('viet',ok)}$('orFb').className='fb '+(ok?'ok':'no');$('orFb').innerHTML=ok?`Chính xác! <span style="font-weight:400">${esc(orS[1])}</span>`:'Chưa đúng trật tự, thử lại nhé';if(ok){gain(8);say(orS[0]);autoNext(orNew,true)}};
$('orNext').onclick=orNew;
segs('wrMode',d=>{$('wrT').classList.toggle('hide',d.m!=='t');$('wrPy').classList.toggle('hide',d.m!=='p');$('wrOr').classList.toggle('hide',d.m!=='o');if(d.m==='t'){if(wrS==='s')hwShow();else sizePad()}});

$('reset').onclick=()=>{const b=$('reset');if(b.dataset.c){S=fresh(S.lv);save();hdr();setLv(S.lv);b.textContent='Đặt lại tiến độ';delete b.dataset.c;toast('Đã đặt lại tiến độ')}else{b.dataset.c=1;b.textContent='Bấm lần nữa để xác nhận xóa';setTimeout(()=>{delete b.dataset.c;b.textContent='Đặt lại tiến độ'},4000)}};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',redraw);
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});


/* ================= pinyin trên chữ + vòng luyện ================= */
const PYI=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s','y','w'],PYF=['iang','iong','uang','ueng','iao','ian','uai','uan','üan','ang','eng','ing','ong','ai','ei','ao','ou','an','en','in','un','ün','ia','ie','ua','uo','ue','üe','ui','iu','er','a','o','e','i','u','ü'];
function pySyl(tok){const g=[];for(const c of tok.normalize('NFD')){if(/[̀-ͯ]/.test(c)&&g.length)g[g.length-1]+=c;else g.push(c)}
  const b=g.map(x=>x[0].toLowerCase()).join('').replace(/v/g,'ü'),V=/[aeiouü]/;
  const go=i=>{if(i>=b.length)return[];const ins=PYI.filter(x=>b.startsWith(x,i));ins.push('');for(const ini of ins){const j=i+ini.length;for(const f of PYF){if(!b.startsWith(f,j))continue;const e=j+f.length;if(/[ngr]$/.test(f)&&f!=='er'&&V.test(b[e]||''))continue;const r=go(e);if(r)return[[i,e],...r]}}if(b[i]==='r'&&i>0){const r=go(i+1);if(r)return[[i,i+1],...r]}return null};
  const r=go(0);return r?r.map(([a,e])=>g.slice(a,e).join('').normalize('NFC').toLowerCase()):null}
function pyQueue(z,p){const hz=[...z].filter(c=>/[一-鿿]/.test(c));let sy=[];for(const t of p.split(/[^A-Za-zÀ-ɏ̀-ͯüÜ]+/).filter(Boolean)){const r=pySyl(t);if(!r)return null;sy=sy.concat(r)}return hz.length===sy.length?sy:null}
const rubyCh=(c,q)=>/[一-鿿]/.test(c)&&q&&q.length?`<ruby>${esc(c)}<rt>${esc(q.shift())}</rt></ruby>`:esc(c);
let AT=0;const autoNext=(fn,ok)=>{clearTimeout(AT);AT=setTimeout(fn,ok?1300:2600)};
const RND={},RN=10;
function rndBox(k){let el=document.querySelector(`.round[data-k="${k}"]`);if(!el){const vh=document.querySelector('#v-'+k+' .vh');if(!vh)return null;el=document.createElement('div');el.className='round';el.dataset.k=k;vh.after(el)}return el}
function rndDraw(k){const r=RND[k]||(RND[k]={a:[],st:0,best:0}),el=rndBox(k);if(!el)return;el.classList.remove('done');
  el.innerHTML=`<b>Vòng luyện</b><div class="pips">${Array.from({length:RN},(_,i)=>`<i class="${r.a[i]==null?'':r.a[i]?'y':'n'}"></i>`).join('')}</div><span class="rs">${r.a.length}/${RN}${r.st>=3?` · <em>đúng liên tiếp ×${r.st}</em>`:''}</span>`}
function rnd(k,ok){const r=RND[k]||(RND[k]={a:[],st:0,best:0});r.a.push(!!ok);r.st=ok?r.st+1:0;r.best=Math.max(r.best,r.st);rndDraw(k);
  if(r.st===5||r.st===10)toast(r.st===10?'10 câu liền đúng, quá đỉnh!':pick(['Đang cháy! 5 câu liền đúng','Phong độ quá! Giữ nhịp nhé','Không ai cản nổi bạn!']));
  if(r.a.length>=RN){const c=r.a.filter(Boolean).length,el=rndBox(k);gain(c);beep('win');
    el.innerHTML=`<b>${c===RN?'Hoàn hảo!':c>=7?'Xong vòng, rất tốt!':'Xong vòng!'}</b><span class="rs">Đúng ${c}/${RN} · chuỗi dài nhất ${r.best} · thưởng +${c} XP</span><button class="btn" data-rnew="${k}">Vòng mới</button>`;el.classList.add('done');
    RND[k]={a:[],st:0,best:0}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rnew]');if(b){const el=b.closest('.round');el.classList.remove('done');rndDraw(b.dataset.rnew)}});
['phat-am','tu-vung','nghe','noi','doc','viet'].forEach(rndDraw);

/* ================= extras: data ================= */
const GR={
1:[{t:'Câu chữ 是 (là)',f:['A','是','B'],d:'Dùng để nói A là B. Phủ định: thêm 不 trước 是.',ex:[['我是学生。','Wǒ shì xuésheng.','Tôi là học sinh.'],['他不是老师。','Tā bú shì lǎoshī.','Anh ấy không phải giáo viên.']],q:['Câu nào đúng?',['我不是医生。','我是不医生。','我医生不是。'],'不 đứng ngay trước 是.']},
{t:'Câu hỏi với 吗',f:['Câu trần thuật','吗','？'],d:'Thêm 吗 vào cuối câu là thành câu hỏi có/không, giữ nguyên trật tự từ.',ex:[['你是中国人吗？','Nǐ shì Zhōngguó rén ma?','Bạn là người Trung Quốc à?'],['你喜欢喝茶吗？','Nǐ xǐhuan hē chá ma?','Bạn có thích uống trà không?']],q:['Biến "你忙" thành câu hỏi:',['你忙吗？','吗你忙？','你吗忙？'],'吗 luôn đứng cuối câu.']},
{t:'很 + tính từ',f:['Chủ ngữ','很','Tính từ'],d:'Tính từ làm vị ngữ trực tiếp, không dùng 是. 很 ở đây thường chỉ để câu tròn nghĩa, không hẳn là "rất".',ex:[['我很高兴。','Wǒ hěn gāoxìng.','Tôi vui.'],['今天很热。','Jīntiān hěn rè.','Hôm nay nóng.']],q:['Câu nào đúng?',['我很忙。','我是忙。','我忙是。'],'Tính từ không đi với 是.']},
{t:'Sở hữu với 的',f:['Người sở hữu','的','Danh từ'],d:'的 nối người sở hữu với vật. Với người thân, bạn thân có thể bỏ 的: 我妈妈.',ex:[['这是我的书。','Zhè shì wǒ de shū.','Đây là sách của tôi.'],['她是我朋友。','Tā shì wǒ péngyou.','Cô ấy là bạn tôi.']],q:['"Điện thoại của bố" là:',['爸爸的手机','手机的爸爸','的爸爸手机'],'Người sở hữu đứng trước 的, vật đứng sau.']},
{t:'Phủ định 不 và 没',f:['不','hiện tại · tương lai · thói quen'],d:'不 phủ định ý muốn, thói quen, tương lai. 没 (没有) phủ định 有 và việc đã xảy ra.',ex:[['我明天不去。','Wǒ míngtiān bú qù.','Mai tôi không đi.'],['我昨天没去。','Wǒ zuótiān méi qù.','Hôm qua tôi không đi.'],['我没有钱。','Wǒ méiyǒu qián.','Tôi không có tiền.']],q:['我昨天___去学校。',['没','不','是'],'Việc trong quá khứ dùng 没.']},
{t:'Từ để hỏi đứng tại chỗ',f:['Câu','什么 / 哪儿 / 谁','ở đúng vị trí cần hỏi'],d:'Giống tiếng Việt: từ để hỏi đứng ngay chỗ của thông tin cần hỏi, và không thêm 吗.',ex:[['你叫什么名字？','Nǐ jiào shénme míngzi?','Bạn tên là gì?'],['你去哪儿？','Nǐ qù nǎr?','Bạn đi đâu?']],q:['"Bạn đi đâu?"',['你去哪儿？','哪儿你去？','你去哪儿吗？'],'Đã có 哪儿 thì không thêm 吗.']}],
2:[{t:'So sánh với 比',f:['A','比','B','Tính từ'],d:'A hơn B. Không dùng 很/非常 trước tính từ; muốn nói hơn nhiều thì thêm 多了 phía sau.',ex:[['他比我高。','Tā bǐ wǒ gāo.','Anh ấy cao hơn tôi.'],['今天比昨天冷多了。','Jīntiān bǐ zuótiān lěng duō le.','Hôm nay lạnh hơn hôm qua nhiều.']],q:['Câu nào đúng?',['他比我高一点儿。','他比我很高。','他高比我。'],'Sau 比 không dùng 很.']},
{t:'了 hoàn thành',f:['Chủ ngữ','V','了','Tân ngữ'],d:'了 sau động từ cho biết hành động đã xong. Phủ định dùng 没 và bỏ 了.',ex:[['我买了一本书。','Wǒ mǎi le yì běn shū.','Tôi đã mua một cuốn sách.'],['我没买。','Wǒ méi mǎi.','Tôi không mua.']],q:['Phủ định của "我吃了饭" là:',['我没吃饭。','我没吃了饭。','我不吃了饭。'],'没 và 了 không đi cùng nhau.']},
{t:'过 kinh nghiệm',f:['Chủ ngữ','V','过','Tân ngữ'],d:'Diễn tả đã từng làm gì. Phủ định: 没 + V + 过.',ex:[['我去过北京。','Wǒ qù guo Běijīng.','Tôi từng đến Bắc Kinh.'],['我没吃过这个菜。','Wǒ méi chī guo zhège cài.','Tôi chưa từng ăn món này.']],q:['"Tôi chưa từng học tiếng Anh":',['我没学过英语。','我不学过英语。','我学没过英语。'],'没 + V + 过.']},
{t:'Đang làm: 正在…呢',f:['Chủ ngữ','正在','V','呢'],d:'Hành động đang diễn ra; có thể dùng 在 hoặc chỉ thêm 呢 cuối câu.',ex:[['我正在看书呢。','Wǒ zhèngzài kàn shū ne.','Tôi đang đọc sách.'],['他在打电话。','Tā zài dǎ diànhuà.','Anh ấy đang gọi điện.']],q:['Câu nào đúng?',['妈妈正在做饭呢。','妈妈做饭正在呢。','正在妈妈做饭。'],'正在 đứng trước động từ.']},
{t:'因为…所以…',f:['因为','nguyên nhân','所以','kết quả'],d:'Vì… nên… Có thể lược một trong hai liên từ.',ex:[['因为下雨，所以我没去。','Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.','Vì trời mưa nên tôi không đi.']],q:['因为他病了，___他没来上课。',['所以','但是','如果'],'Kết quả đi với 所以.']},
{t:'Bổ ngữ trạng thái 得',f:['Chủ ngữ','V','得','Tính từ'],d:'Đánh giá hành động làm ra sao. Có tân ngữ thì lặp động từ: 她说汉语说得很好.',ex:[['他跑得很快。','Tā pǎo de hěn kuài.','Anh ấy chạy rất nhanh.'],['她汉语说得很好。','Tā Hànyǔ shuō de hěn hǎo.','Cô ấy nói tiếng Hán rất giỏi.']],q:['Câu nào đúng?',['他写得很好。','他写的很好。','他很好写得。'],'Nối động từ với bổ ngữ bằng 得.']}],
3:[{t:'Câu chữ 把',f:['Chủ ngữ','把','Tân ngữ','V','kết quả'],d:'Đưa tân ngữ lên trước để nhấn mạnh việc xử lý nó. Động từ không đứng trơ trọi mà phải có kết quả, 了, hướng…',ex:[['我把作业做完了。','Wǒ bǎ zuòyè zuò wán le.','Tôi làm xong bài tập rồi.'],['请把门关上。','Qǐng bǎ mén guān shang.','Làm ơn đóng cửa lại.']],q:['Câu nào đúng?',['他把手机放在桌子上了。','他把手机放。','他放把手机桌子上。'],'Sau 把 + tân ngữ là động từ kèm thành phần khác.']},
{t:'Câu bị động 被',f:['Đối tượng','被','người làm','V','kết quả'],d:'Đối tượng chịu tác động đứng đầu câu; hay dùng cho việc không như ý.',ex:[['我的手机被弟弟拿走了。','Wǒ de shǒujī bèi dìdi ná zǒu le.','Điện thoại của tôi bị em trai lấy mất.']],q:['"Cái cốc bị anh ấy làm vỡ":',['杯子被他打破了。','他被杯子打破了。','杯子打破被他了。'],'Vật chịu tác động đứng trước 被.']},
{t:'Bổ ngữ kết quả',f:['V','完 / 好 / 懂 / 到 / 错'],d:'Gắn ngay sau động từ để nói kết quả: xong, tốt, hiểu, được, sai.',ex:[['我听懂了。','Wǒ tīng dǒng le.','Tôi nghe hiểu rồi.'],['我找到手机了。','Wǒ zhǎo dào shǒujī le.','Tôi tìm thấy điện thoại rồi.']],q:['"Tôi viết sai rồi":',['我写错了。','我错写了。','我写了错。'],'Kết quả đứng ngay sau động từ.']},
{t:'越来越 + tính từ',f:['Chủ ngữ','越来越','Tính từ'],d:'Ngày càng… Không thêm 很 trước tính từ.',ex:[['天气越来越冷了。','Tiānqì yuèláiyuè lěng le.','Thời tiết ngày càng lạnh.']],q:['Câu nào đúng?',['他的汉语越来越好了。','他的汉语越来越很好。','越来越他的汉语好。'],'Không dùng 很 sau 越来越.']},
{t:'除了…以外，还/都…',f:['除了','A','以外','还 / 都'],d:'还: ngoài A còn thêm (tính cả A). 都: ngoài A thì tất cả đều (loại A ra).',ex:[['除了汉语以外，他还会说英语。','Chúle Hànyǔ yǐwài, tā hái huì shuō Yīngyǔ.','Ngoài tiếng Hán, anh ấy còn biết tiếng Anh.'],['除了小王，大家都来了。','Chúle Xiǎo Wáng, dàjiā dōu lái le.','Trừ Tiểu Vương, mọi người đều đến.']],q:['除了咖啡，我___喜欢喝茶。(thích cả hai)',['还','都','也不'],'Tính thêm vào thì dùng 还.']},
{t:'如果…就…',f:['如果','điều kiện','就','kết quả'],d:'Nếu… thì… 就 đứng sau chủ ngữ của vế sau.',ex:[['如果明天下雨，我们就不去了。','Rúguǒ míngtiān xià yǔ, wǒmen jiù bú qù le.','Nếu mai mưa thì chúng ta không đi nữa.']],q:['如果你有时间，我们___一起去吧。',['就','才','但'],'如果 đi với 就.']}],
4:[{t:'只要…就…',f:['只要','điều kiện đủ','就','kết quả'],d:'Chỉ cần có điều kiện này là sẽ có kết quả.',ex:[['只要努力，就能成功。','Zhǐyào nǔlì, jiù néng chénggōng.','Chỉ cần cố gắng là sẽ thành công.']],q:['只要你坚持，___一定能学好。',['就','才','却'],'只要 đi với 就.']},
{t:'只有…才…',f:['只有','điều kiện bắt buộc','才','kết quả'],d:'Chỉ có… mới… Phân biệt: 只要…就 là đủ, 只有…才 là bắt buộc.',ex:[['只有多练习，才能说得流利。','Zhǐyǒu duō liànxí, cái néng shuō de liúlì.','Chỉ có luyện nhiều mới nói lưu loát được.']],q:['只有每天复习，___能记住这些词。',['才','就','都'],'只有 đi với 才.']},
{t:'不管…都…',f:['不管','từ nghi vấn','都','kết quả'],d:'Bất kể thế nào kết quả vẫn không đổi. Sau 不管 phải có từ nghi vấn hoặc lựa chọn.',ex:[['不管天气怎么样，他都去跑步。','Bùguǎn tiānqì zěnmeyàng, tā dōu qù pǎobù.','Dù thời tiết thế nào anh ấy cũng đi chạy.']],q:['Câu nào đúng?',['不管多忙，他都坚持锻炼。','不管很忙，他都坚持锻炼。','不管多忙，他就坚持锻炼。'],'不管 + từ nghi vấn (多忙), đi với 都.']},
{t:'不但…而且…',f:['不但','A','而且','B'],d:'Không những A mà còn B; B thường tiến thêm một bậc.',ex:[['她不但聪明，而且很努力。','Tā búdàn cōngming, érqiě hěn nǔlì.','Cô ấy không những thông minh mà còn rất chăm.']],q:['这家饭店不但便宜，___很好吃。',['而且','但是','所以'],'不但 đi với 而且.']},
{t:'连…都/也…',f:['连','X','都 / 也','V'],d:'Nhấn mạnh trường hợp cực đoan: ngay cả X cũng…',ex:[['他连饭都没吃就去上班了。','Tā lián fàn dōu méi chī jiù qù shàngbān le.','Anh ấy cơm cũng chưa ăn đã đi làm.']],q:['这个字太简单了，连孩子___会写。',['都','就','才'],'连 đi với 都/也.']},
{t:'既然…就…',f:['既然','sự thật đã biết','就','quyết định'],d:'Đã… thì… Vế đầu là điều đã chắc chắn, vế sau là quyết định dựa vào đó.',ex:[['既然你累了，就早点儿休息吧。','Jìrán nǐ lèi le, jiù zǎo diǎnr xiūxi ba.','Đã mệt rồi thì nghỉ sớm đi.']],q:['既然决定了，___别再想了。',['就','才','而且'],'既然 đi với 就.']}]};
if(HD.GRX)for(const l in HD.GRX)GR[l].push(...HD.GRX[l]);
const DLG=HD.DLG;
const RAD=[['亻','Nhân đứng','người','你他们休住'],['口','Khẩu','miệng, ăn nói','吃喝叫唱吗'],['氵','Thủy (ba chấm)','nước','洗游河汉清'],['扌','Thủ (tay)','việc làm bằng tay','打找把拿推'],['木','Mộc','cây, gỗ','树林李机校'],['女','Nữ','phụ nữ','妈姐好她安'],['讠','Ngôn','lời nói','说话语请谢'],['日','Nhật','mặt trời, thời gian','明早时晴昨'],['月','Nguyệt / Nhục','trăng; thịt, cơ thể','朋期脸脚服'],['忄','Tâm đứng','tình cảm, tâm trạng','忙快慢情怕'],['心','Tâm','tim, suy nghĩ','想思忘意您'],['艹','Thảo','cỏ cây','草菜茶花药'],['宀','Miên','mái nhà','家字安室定'],['辶','Sước','đi lại','这还近远送'],['钅','Kim','kim loại','钱铁银错钟'],['纟','Mịch','tơ sợi','红给经绿练'],['土','Thổ','đất','地在场城坐'],['灬','Hỏa (bốn chấm)','lửa','点热照然熊'],['火','Hỏa','lửa','炒烧灯烦炸'],['目','Mục','mắt','眼睛看睡相'],['门','Môn','cửa','问间们闻闹'],['饣','Thực','ăn uống','饭饿饱馆饺'],['⻊','Túc','chân, đi lại','跑跳路踢跟'],['贝','Bối','vỏ sò, tiền của','贵货购费贴'],['疒','Nạch','bệnh tật','病疼瘦痛疗'],['雨','Vũ','mưa, thời tiết','雪零雷需露'],['王','Ngọc','ngọc, quý','玩现球理班'],['力','Lực','sức lực','动助男加办'],['刂','Đao đứng','dao, cắt','到别刻刚利'],['犭','Khuyển','loài thú','狗猫猪狮独'],['衤','Y','quần áo','衬衫裤被袜'],['⺮','Trúc','tre, đồ tre','笔答第等筷'],['囗','Vi','vây quanh','国回图园四'],['广','Nghiễm','nhà rộng','店床座庆应'],['禾','Hòa','lúa, cây trồng','和秋种租科'],['车','Xa','xe cộ','辆轻较软转']];
const FAM=[['请','讠','qǐng','mời, xin · lời nói'],['情','忄','qíng','tình cảm · tấm lòng'],['清','氵','qīng','trong, sạch · nước'],['晴','日','qíng','trời nắng · mặt trời'],['睛','目','jīng','tròng mắt · con mắt']];
const HV=[['学生','học sinh'],['注意','chú ý'],['经验','kinh nghiệm'],['历史','lịch sử'],['世界','thế giới'],['同意','đồng ý'],['成功','thành công'],['关心','quan tâm'],['问题','vấn đề'],['准备','chuẩn bị'],['理想','lý tưởng'],['责任','trách nhiệm'],['影响','ảnh hưởng'],['决定','quyết định'],['健康','kiện khang · khỏe mạnh'],['环境','hoàn cảnh · môi trường']];
const TIPS=[['部','Học bộ thủ trước','Khoảng 50 bộ thủ phổ biến xuất hiện trong phần lớn chữ HSK. Biết bộ là đoán được nhóm nghĩa: có <strong>氵</strong> thường liên quan đến nước, có <strong>口</strong> liên quan đến miệng.'],['形','Chữ hình thanh: nửa nghĩa, nửa âm','<strong>妈 吗 骂 码</strong> đều có 马 (mǎ) nên đều đọc "ma". Thấy phần chỉ âm quen, hãy đoán cách đọc trước rồi mới tra.'],['故','Chiết tự thành câu chuyện','Tách chữ thành bộ phận rồi bịa một câu chuyện có hình ảnh: <strong>休</strong> = người tựa gốc cây → nghỉ ngơi. Chuyện càng lạ càng nhớ lâu.'],['越','Đọc thử âm Hán Việt','Mỗi chữ Hán có một âm Hán Việt: <strong>学生</strong> = học sinh, <strong>问题</strong> = vấn đề. Đây là lợi thế lớn mà người học nước khác không có.'],['复','Ôn ngắt quãng 1–2–4–8–16','Ôn lại đúng lúc sắp quên: sau 1, 2, 4, 8, 16 ngày. Thẻ từ vựng trong trang đã tự xếp lịch theo cách này.'],['句','Học từ trong câu','Đừng học từ rời. Mỗi từ mới hãy gắn với một câu ngắn có nghĩa với bạn: <strong>我喜欢喝咖啡</strong> nhớ lâu hơn chỉ chữ 咖啡.'],['影','Shadowing: nói đuổi','Nghe một câu, nói theo trễ nửa giây, bắt chước cả ngữ điệu. 10 phút mỗi ngày cải thiện thanh điệu rất rõ.'],['写','Viết tay 5 chữ mỗi ngày','Viết mỗi chữ 5 lần: 3 lần nhìn mẫu, 2 lần che mẫu. Nói to âm đọc khi viết để nối hình, âm và nghĩa.'],['声','Nhớ quy tắc biến điệu','Hai thanh 3 liền nhau thì thanh đầu đọc thành thanh 2: <strong>你好</strong> → ní hǎo. <strong>不</strong> trước thanh 4 đọc bú: 不是 bú shì. <strong>一</strong> trước thanh 4 đọc yí, trước thanh khác đọc yì.'],['日','Ít mà đều','20 phút mỗi ngày hiệu quả hơn 3 tiếng dồn vào cuối tuần. Giữ chuỗi ngày học, hoàn thành mục tiêu 50 XP là đủ.']];
const STO=[['女','子','好','Người mẹ (女) bế đứa con (子): thế là tốt, là hay.'],['亻','木','休','Người (亻) tựa lưng vào gốc cây (木): nghỉ ngơi.'],['日','月','明','Mặt trời (日) và mặt trăng (月) cùng chiếu: sáng.'],['田','力','男','Người dùng sức (力) trên ruộng (田): đàn ông.'],['宀','女','安','Người phụ nữ (女) ở dưới mái nhà (宀): bình an.'],['手','目','看','Đưa tay (手) lên che trên mắt (目) để nhìn xa: xem.'],['亻','言','信','Lời nói (言) của con người (亻) phải giữ: tin tưởng.'],['人','人','从','Người này đi theo sau người kia: theo, từ.'],['小','大','尖','Trên nhỏ, dưới to: nhọn.'],['亡','心','忘','Trái tim (心) đã mất (亡) đi điều gì đó: quên.'],['鱼','羊','鲜','Cá (鱼) và thịt dê (羊) ngon nhất khi còn: tươi.'],['宀','豕','家','Dưới mái nhà (宀) có nuôi con lợn (豕): ngôi nhà.']];
const COMP=[['好','女','子','hǎo','tốt'],['休','亻','木','xiū','nghỉ'],['明','日','月','míng','sáng'],['男','田','力','nán','nam'],['安','宀','女','ān','yên'],['信','亻','言','xìn','tin'],['从','人','人','cóng','theo'],['林','木','木','lín','rừng'],['尖','小','大','jiān','nhọn'],['忘','亡','心','wàng','quên'],['鲜','鱼','羊','xiān','tươi'],['妈','女','马','mā','mẹ'],['吗','口','马','ma','trợ từ hỏi'],['们','亻','门','men','số nhiều'],['问','门','口','wèn','hỏi'],['红','纟','工','hóng','đỏ'],['江','氵','工','jiāng','sông'],['时','日','寸','shí','thời gian'],['李','木','子','lǐ','quả mận, họ Lý'],['字','宀','子','zì','chữ'],['想','相','心','xiǎng','nghĩ, nhớ'],['他','亻','也','tā','anh ấy'],['地','土','也','dì','đất'],['跑','⻊','包','pǎo','chạy'],['饭','饣','反','fàn','cơm'],['请','讠','青','qǐng','mời'],['情','忄','青','qíng','tình'],['清','氵','青','qīng','trong'],['晴','日','青','qíng','nắng'],['睛','目','青','jīng','tròng mắt'],['草','艹','早','cǎo','cỏ'],['花','艹','化','huā','hoa'],['思','田','心','sī','suy nghĩ'],['姐','女','且','jiě','chị'],['吃','口','乞','chī','ăn'],['河','氵','可','hé','sông'],['唱','口','昌','chàng','hát'],['早','日','十','zǎo','sớm']];

/* ================= shared ================= */
const CN='一二三四五六七八九十';
const cnum=n=>{n=n+1;if(n<=10)return CN[n-1];const t=Math.floor(n/10),u=n%10;return (t>1?CN[t-1]:'')+'十'+(u?CN[u-1]:'')};
const HEART='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
const STAR=on=>`<svg viewBox="0 0 24 24" class="st ${on?'on':''}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>`;
const BIGSTAR='<svg class="bst" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
let AC=null;
function beep(k){if(S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const now=AC.currentTime,seq=k==='ok'?[[660,0],[990,.09]]:k==='no'?[[220,0],[165,.13]]:[[523,0],[659,.1],[784,.2],[1046,.32]];seq.forEach(([f,t])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=k==='no'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,now+t);g.gain.exponentialRampToValueAtTime(k==='no'?.06:.2,now+t+.02);g.gain.exponentialRampToValueAtTime(.0001,now+t+.2);o.connect(g);g.connect(AC.destination);o.start(now+t);o.stop(now+t+.22)})}catch(e){}}
function muteUI(){$('mute').setAttribute('aria-pressed',String(!S.mute));$('muteT').textContent=S.mute?'Tắt tiếng':'Âm hiệu'}
$('mute').onclick=()=>{S.mute=!S.mute;save();muteUI();if(!S.mute)beep('ok')};
const TV={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù',ü:'ǖǘǚǜ'},T2={};for(const b in TV)[...TV[b]].forEach((c,k)=>{T2[c]=[b,k]});
function retone(p){const ch=[...p],out=new Set();ch.forEach((c,i)=>{if(T2[c]){const[b,k]=T2[c];for(let t=0;t<4;t++)if(t!==k){const n=ch.slice();n[i]=TV[b][t];out.add(n.join(''))}}});return shuf([...out])}
function pyOpts(w,pool){const v=retone(w.p).concat(shuf(pool.filter(x=>x!==w)).map(x=>x.p)).filter((x,i,a)=>x!==w.p&&a.indexOf(x)===i).slice(0,3);return shuf([w.p,...v])}
function mc(w,pool,key){return shuf([w,...shuf(pool.filter(x=>x!==w&&x[key]!==w[key]&&x.p.toLowerCase()!==w.p.toLowerCase())).slice(0,3)])}
const stages=lv=>{const out=[];(TOP[lv]||[]).forEach((tp,ti)=>{const n=Math.ceil(tp.ws.length/8),sz=Math.ceil(tp.ws.length/n);for(let i=0;i<n;i++)out.push({k:lv+'-'+ti+'-'+i,type:'les',ti,i,ws:tp.ws.slice(i*sz,i*sz+sz)});out.push({k:lv+'-'+ti+'-b',type:'boss',ti,ws:tp.ws})});return out};
const nodeDone=n=>(S.les[n.k]||0)>0;
const CUPN={g:'Cúp vàng',s:'Cúp bạc',b:'Cúp đồng'};
const cupOf=(lv,ti)=>{const ns=stages(lv).filter(n=>n.ti===ti),b=ns.find(n=>n.type==='boss');if(!b||!nodeDone(b))return null;const s=ns.reduce((a,n)=>a+(S.les[n.k]||0),0),m=ns.length*3,r=s/m;return{t:r>=.9?'g':r>=.67?'s':'b',s,m}};
const cupSvg=c=>`<img class="cupi" src="cup.webp" alt="" draggable="false" loading="lazy">`;
const cupNode=(lv,ti)=>{const c=cupOf(lv,ti);return `<div class="cupn t-${c?c.t:'l'} ${c?'got':''}">${cupSvg()}<b>${c?CUPN[c.t]+' · chặng '+(ti+1):'Cúp chặng '+(ti+1)}</b><small>${c?c.s+' / '+c.m+' sao'+(c.t!=='g'?' · làm lại để nâng cúp':''):'Vượt ải chặng để nhận cúp'}</small></div>`};
const lvOpen=lv=>lv===1||(S.test[lv-1]||0)>=60||!!(S.open&&S.open[lv]);
const unlocked=(lv,i)=>lvOpen(lv)&&(i===0||nodeDone(stages(lv)[i-1]));
const lvPassed=lv=>(S.test[lv]||0)>=60;
document.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s)say(s.dataset.say,+s.dataset.r||.85)});

/* ================= lesson path ================= */
function pathRender(){const lv=S.lv,st=stages(lv);$('phT').textContent='Lộ trình HSK '+lv;
  const map=`<div class="panel"><h3>Bản đồ 4 cấp</h3><div class="lvmap">${[1,2,3,4].map(l=>`<button data-golv="${l}" class="${l===lv?'on':''} ${lvPassed(l)?'pass':lvOpen(l)?'':'lk'}"><span class="hz">${['','一','二','三','四'][l]}</span><b>HSK ${l}</b><small>${lvPassed(l)?'Đã vượt':lvOpen(l)?'Đang mở':'Đang khóa'}</small></button>`).join('')}</div></div>`;
  if(!lvOpen(lv)){$('path').innerHTML=`<div class="lockbox"><div class="lk hz">锁</div><h2>HSK ${lv} đang khóa</h2><p>Vượt ải cuối của HSK ${lv-1}, tức bài thi thử đạt từ 60%, để mở lộ trình này. Các phần luyện tập, trò chơi và thi thử vẫn dùng tự do.</p><div class="cta2"><button class="btn p big" data-gotest="${lv-1}">Thi ải cuối HSK ${lv-1}</button><button class="btn big" data-golv="${lv-1}">Quay lại HSK ${lv-1}</button></div></div>`;$('pside').innerHTML=map;return}
  const cur=st.findIndex(n=>!nodeDone(n));let h='';
  TOP[lv].forEach((tp,ti)=>{const ns=st.map((n,i)=>({n,i})).filter(o=>o.n.ti===ti),dn=ns.filter(o=>nodeDone(o.n)).length;
    h+=`<div class="chap ${dn===ns.length?'ok':''}"><span class="hz">${dn===ns.length?'✓':cnum(ti)}</span><div><b>Chặng ${ti+1}: ${esc(tp.t)}</b><small>${tp.ws.length} từ · ${dn}/${ns.length} ải nhỏ</small></div></div>`;
    ns.forEach(({n,i})=>{const sv=S.les[n.k]||0,lock=!unlocked(lv,i),xo=Math.round(Math.sin(i*1.2)*110),stars=`<div class="stars">${[1,2,3].map(k=>STAR(sv>=k)).join('')}</div>`;
      if(n.type==='les')h+=`<div class="node ${sv?'done':''} ${lock?'lock':''} ${i===cur?'cur':''}" style="--x:${xo}">${i===cur?'<div class="bub">Bắt đầu!</div>':''}<button class="n hz" data-i="${i}" aria-label="Bài ${n.i+1}${lock?' (đang khóa)':''}">${lock?LOCK:BIGSTAR}</button>${stars}<b>Bài ${n.i+1}</b><small class="hz">${n.ws.slice(0,4).map(w=>esc(w.h)).join(' · ')}</small></div>`;
      else h+=`<div class="node boss ${sv?'done':''} ${lock?'lock':''} ${i===cur?'cur':''}" style="--x:0">${i===cur?'<div class="bub">Vượt ải!</div>':''}<button class="n hz" data-i="${i}" aria-label="Ải chặng ${ti+1}${lock?' (đang khóa)':''}">${lock?LOCK:'关'}</button>${stars}<b>Ải chặng ${ti+1}</b><small>12 câu · sai tối đa 2</small></div>`+cupNode(lv,ti)})});
  h+=`<div class="node final ${cur<0?'cur':''}" style="--x:0">${cur<0?'<div class="bub">Ải cuối!</div>':''}<button class="n hz" data-gotest="${lv}">考</button><b>Ải cuối: Thi thử HSK ${lv}</b><small>${S.test[lv]!=null?'Điểm cao nhất '+S.test[lv]+'%'+(lvPassed(lv)?' · Đã vượt':''):lv<4?'Đạt 60% để mở HSK '+(lv+1):'Đạt 60% để hoàn thành lộ trình'}</small></div>`;
  $('path').innerHTML=h;
  const doneN=st.filter(nodeDone).length,starN=st.reduce((a,n)=>a+(S.les[n.k]||0),0),nx=cur<0?null:st[cur];
  const lines=['Chào bạn! Mỗi chặng là một chủ đề, vượt hết ải nhỏ rồi đánh boss cuối chặng nhé.','Mẹo: bấm vào thẻ từ để nghe trước khi làm bài.','Sai cũng không sao, câu sai sẽ quay lại cuối bài để bạn sửa.'];
  $('pside').innerHTML=`<div class="mascot"><svg><use href="#mascot"/></svg><div class="say">${cur<0?'Bạn đã vượt hết các ải HSK '+lv+'! Còn ải cuối: bài thi thử.':lines[cur%3]}</div></div>
   <div class="panel"><h3>Tiến độ HSK ${lv}</h3><div class="pbar"><i style="width:${doneN/st.length*100}%"></i></div><p class="muted" style="margin:8px 0 0;font-size:14px">${doneN} / ${st.length} ải · ${starN} / ${st.length*3} sao · ${W[lv].length} từ</p></div>
   ${nx?`<div class="panel"><h3>${nx.type==='boss'?'Ải chặng '+(nx.ti+1)+': '+esc(TOP[lv][nx.ti].t):'Tiếp theo: chặng '+(nx.ti+1)+', bài '+(nx.i+1)}</h3>${nx.type==='boss'?`<p class="muted" style="margin:0">12 câu hỏi trộn từ cả ${nx.ws.length} từ của chặng. Sai quá 2 câu là phải làm lại.</p>`:`<div class="wlist">${nx.ws.map(w=>`<button data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><small>${esc(w.m)}</small></button>`).join('')}</div>`}<button class="btn p big" style="width:100%;justify-content:center;margin-top:12px" data-start="${cur}">${nx.type==='boss'?'Vượt ải':'Vào học'}</button></div>`:''}${map}`}
function pathClick(e){const g=e.target.closest('[data-gotest]');if(g){const l=+g.dataset.gotest;if(l!==S.lv)setLv(l);location.hash='kiem-tra';return}const v=e.target.closest('[data-golv]');if(v){setLv(+v.dataset.golv);return}
  const s2=e.target.closest('[data-start]');if(s2){startLesson(S.lv,+s2.dataset.start);return}
  const b=e.target.closest('button.n[data-i]');if(!b)return;const i=+b.dataset.i;if(!unlocked(S.lv,i)){toast('Hãy vượt ải trước đó để mở khóa');beep('no');return}startLesson(S.lv,i)}
$('path').onclick=pathClick;$('pside').onclick=pathClick;

/* ================= lesson player ================= */
let L=null;
const toneK=w=>{if([...w.h].length!==1)return -1;const m=[...w.p].filter(c=>T2[c]);return m.length===1?T2[m[0]][1]:-1};
const plainPy=p=>p.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/v/g,'u').replace(/[^a-z]/g,'');
const senOf=(w,lv)=>{const c=(SEN[lv]||[]).filter(s=>s[0].split(' ').includes(w.h));return c.length?pick(c):null};
/* mỗi bài một "phong cách" khác nhau để lộ trình không lặp */
const uniqPy=ws=>{const seen=new Set();return shuf(ws).filter(w=>{const k=plainPy(w.p);if(seen.has(k))return false;seen.add(k);return true}).slice(0,4)};
const PLAN=[{see:3,mean:3,tf:2,listen:1,py:1,lmean:1,tone:1,fill:1,type:1},
 {listen:3,lmean:3,tone:2,py:2,tf:1,see:1,mean:1,fill:1,type:1},
 {type:3,fill:3,mean:2,py:1,see:1,listen:1,tf:1,lmean:1,tone:1},
 {tf:2,tone:2,fill:2,lmean:2,type:2,see:1,mean:1,listen:1,py:1}];
function planQs(ws,lv,pat){const used={},out=[];let prev='';ws.forEach(w=>{let best=null,bs=1e9;for(const t in pat){if(!pat[t]||t===prev)continue;if(t==='tone'&&toneK(w)<0)continue;if(t==='fill'&&!senOf(w,lv))continue;const sc=(used[t]||0)/pat[t]+Math.random()*.35;if(sc<bs){bs=sc;best=t}}best=best||'see';used[best]=(used[best]||0)+1;prev=best;out.push({t:best,w})});return out}
function startLesson(lv,idx){const node=stages(lv)[idx];let ws,qs;
  const sens=SEN[lv]||[];
  if(node.type==='boss'){ws=node.ws;qs=planQs(shuf(ws).slice(0,10),lv,PLAN[3]);qs.splice(3,0,{t:'match',ws:shuf(ws).slice(0,4)});qs.splice(7,0,{t:'lmatch',ws:uniqPy(ws)});qs.push({t:'trans',s:pick(sens)},{t:'order',s:pick(sens)})}
  else{ws=node.ws;const pat=PLAN[(node.i+node.ti)%4];qs=planQs(shuf(ws),lv,pat);
    const mk=(node.i+node.ti)%2?['lmatch','match']:['match','lmatch'];
    const mw=t=>t==='lmatch'?uniqPy(ws):shuf(ws).slice(0,4);qs.splice(3,0,{t:mk[0],ws:mw(mk[0])});if(ws.length>6)qs.splice(8,0,{t:mk[1],ws:mw(mk[1])});
    const rel=sens.filter(s=>ws.some(w=>s[0].replace(/ /g,'').includes(w.h))),s1=pick(rel.length?rel:sens),s2=pick(rel.length>1?rel.filter(x=>x!==s1):sens);
    qs.splice(Math.min(6,qs.length),0,{t:'trans',s:s2});qs.push({t:'order',s:s1})}
  L={lv,idx,node,boss:node.type==='boss',ws,qs,hearts:3,mist:0,combo:0,best:0,i:0,okN:0,total:qs.length,quit:0};$('les').classList.remove('hide');document.body.style.overflow='hidden';lesIntro()}
function lesTop(){$('lesBar').style.width=(L.okN/L.total*100)+'%';$('lesHearts').innerHTML=HEART.repeat(Math.max(0,L.hearts))+`<span class="lost">${HEART.repeat(3-Math.max(0,L.hearts))}</span>`;$('lesCombo').textContent='Liên tiếp ×'+L.combo;$('lesCombo').classList.toggle('hide',L.combo<3)}
function foot(st,html,btn){$('lesFoot').className='lesFoot '+(st||'');$('lesFb').innerHTML=html||'';$('lesGo').textContent=btn||'';$('lesGo').classList.toggle('hide',!btn)}
function lesIntro(){lesTop();if(L.boss){$('lesIn').innerHTML=`<div class="res"><svg class="pd"><use href="#mascot"/></svg><div class="seal2 hz">关</div><h2>Ải chặng ${L.node.ti+1}</h2><p class="muted" style="max-width:46ch;margin:0">${esc(TOP[L.lv][L.node.ti].t)} · ${L.qs.length} câu hỏi trộn từ cả chặng. Bạn có 3 tim: sai quá 2 câu là phải đánh lại ải.</p></div>`;foot('','<span class="muted" style="font-weight:600">Sẵn sàng chưa?</span>','Vào ải');L.go=()=>{L.i=0;lesQ()};return}$('lesIn').innerHTML=`<div class="lq">Chặng ${L.node.ti+1}, bài ${L.node.i+1}: làm quen ${L.ws.length} từ mới</div><p class="muted" style="margin:-6px 0 0">Bấm từng thẻ để nghe phát âm. Nhìn kỹ mặt chữ, rồi bắt đầu thử thách.</p><div class="intro">${L.ws.map(w=>`<button class="ic" data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><b>${esc(w.p)}</b><small>${esc(w.m)}</small></button>`).join('')}</div>`;
  foot('','<span class="muted" style="font-weight:600">Bạn có 3 trái tim. Sai 3 lần sẽ phải làm lại.</span>','Bắt đầu thử thách');L.go=()=>{L.i=0;lesQ()}}
function lesQ(){lesTop();if(L.i>=L.qs.length)return lesEnd(true);const q=L.qs[L.i];L.lock=false;foot('','','');const box=$('lesIn');
  const opt=(arr,lab,hz)=>`<div class="lopts">${arr.map((o,k)=>`<button class="lo" data-k="${k}"><kbd>${k+1}</kbd><span class="${hz?'hz big':''}">${lab(o)}</span></button>`).join('')}</div>`;
  const TN=['Thanh 1 · ngang','Thanh 2 · lên','Thanh 3 · xuống rồi lên','Thanh 4 · xuống'],TS=['ā','á','ǎ','à'];
  if(q.w&&['tf','lmean','tone','fill','type'].includes(q.t)){const w=q.w,pool=W[L.lv];
    if(q.t==='tf'){if(q.v==null){q.v=Math.random()<.5;q.shown=q.v?w.m:pick(pool.filter(x=>x.m!==w.m)).m}q.o=['Đúng','Sai'];q.a=q.v?0:1;
      box.innerHTML=`<div class="lq">Đúng hay sai?</div><div class="tfcard"><button class="spk" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span><span class="eq">=</span><b>${esc(q.shown)}</b></div><div class="lopts tf">${q.o.map((o,k)=>`<button class="lo ${k?'no2':'ok2'}" data-k="${k}"><kbd>${k+1}</kbd><span>${k?'✗':'✓'} ${o}</span></button>`).join('')}</div>`}
    if(q.t==='lmean'){q.o=mc(w,pool,'m');q.a=q.o.indexOf(w);box.innerHTML=`<div class="lq">Nghe và chọn nghĩa đúng</div><div class="lbig"><button class="spk xl" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><button class="spk" data-say="${esc(w.h)}" data-r=".55" aria-label="Nghe chậm">${IC.slow}</button><span class="muted">Không nhìn chữ, chỉ nghe thôi!</span></div>`+opt(q.o,x=>esc(x.m));setTimeout(()=>say(w.h),300)}
    if(q.t==='tone'){q.o=[0,1,2,3];q.a=toneK(w);box.innerHTML=`<div class="lq">Chữ này đọc thanh mấy?</div><div class="lbig"><button class="spk xl" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span><span class="pyplain">${esc(plainPy(w.p))}</span></div>`+opt(q.o,k=>`<span class="tmk">${TS[k]}</span> ${TN[k]}`);setTimeout(()=>say(w.h),300)}
    if(q.t==='fill'){if(!q.s)q.s=senOf(w,L.lv);const src=L.ws.length>=4?L.ws:pool;let o=mc(w,src,'h');if(o.length<4)o=mc(w,pool,'h');q.o=o;q.a=o.indexOf(w);
      const toks=q.s[0].split(' ').map(t=>t===w.h?'<span class="blank">？</span>':esc(t)).join('');
      box.innerHTML=`<div class="lq">Điền từ còn thiếu</div><div class="fillc"><div class="hz">${toks}</div><small>${esc(q.s[2])}</small></div>`+opt(q.o,x=>esc(x.h),1)}
    if(q.t==='type'){box.innerHTML=`<div class="lq">Gõ pinyin của từ này</div><div class="lbig"><button class="spk" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span><span class="muted" style="font-size:18px">${esc(w.m)}</span></div><input id="tin" class="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ không dấu, ví dụ: nihao"><p class="muted" style="margin:0;font-size:14px">Không cần gõ dấu thanh. Bấm Enter để kiểm tra.</p>`;
      const inp=$('tin');setTimeout(()=>inp.focus(),50);foot('','','Kiểm tra');L.go=()=>{if(!inp.value.trim()){inp.focus();return}const ok=plainPy(inp.value)===plainPy(w.p);inp.classList.add(ok?'ok':'no');inp.disabled=true;answer(ok,null,q)};return}
    box.querySelectorAll('.lo').forEach(b=>b.onclick=()=>answer(+b.dataset.k===q.a,b,q));return}
  if(q.t==='trans'){if(!q.o){const others=shuf((SEN[L.lv]||[]).filter(x=>x!==q.s)).slice(0,3).map(x=>x[2]);q.o=shuf([q.s[2],...others])}q.a=q.o.indexOf(q.s[2]);
    box.innerHTML=`<div class="lq">Câu này nghĩa là gì?</div><div class="fillc"><div class="lbig" style="gap:12px"><button class="spk" data-say="${esc(q.s[0].replace(/ /g,''))}" aria-label="Nghe">${IC.spk}</button><span class="hz" style="font-size:clamp(26px,4vw,34px)">${esc(q.s[0].replace(/ /g,''))}</span></div><small>${esc(q.s[1])}</small></div>`+opt(q.o,x=>esc(x));
    box.querySelectorAll('.lo').forEach(b=>b.onclick=()=>answer(+b.dataset.k===q.a,b,q));setTimeout(()=>say(q.s[0].replace(/ /g,'')),300);return}
  if(q.w){const w=q.w,pool=W[L.lv];
    if(q.t==='py'){q.o=pyOpts(w,pool);q.a=q.o.indexOf(w.p)}else{q.o=mc(w,pool,q.t==='see'?'m':'h');q.a=q.o.indexOf(w)}
    if(q.t==='see')box.innerHTML=`<div class="lq">Chữ này nghĩa là gì?</div><div class="lbig"><button class="spk" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span></div>`+opt(q.o,x=>esc(x.m));
    if(q.t==='mean')box.innerHTML=`<div class="lq">Chọn chữ Hán có nghĩa «${esc(w.m)}»</div>`+opt(q.o,x=>esc(x.h),1);
    if(q.t==='listen'){box.innerHTML=`<div class="lq">Nghe và chọn chữ đúng</div><div class="lbig"><button class="spk xl" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><button class="spk" data-say="${esc(w.h)}" data-r=".55" aria-label="Nghe chậm">${IC.slow}</button></div>`+opt(q.o,x=>esc(x.h),1);setTimeout(()=>say(w.h),300)}
    if(q.t==='py')box.innerHTML=`<div class="lq">Pinyin nào đúng? Chú ý dấu thanh!</div><div class="lbig"><span class="hz">${esc(w.h)}</span><span class="muted" style="font-size:18px">${esc(w.m)}</span></div>`+opt(q.o,x=>esc(x));
    box.querySelectorAll('.lo').forEach(b=>b.onclick=()=>answer(+b.dataset.k===q.a,b,q));return}
  if(q.t==='match'||q.t==='lmatch'){const A=shuf(q.ws),B=shuf(q.ws),lm=q.t==='lmatch';box.innerHTML=`<div class="lq">${lm?'Nghe rồi ghép với chữ Hán':'Ghép chữ với nghĩa đúng'}</div><div class="mgrid"><div>${A.map((w,k)=>lm?`<button class="mt snd" data-h="${esc(w.h)}" data-s="l" aria-label="Âm thanh ${k+1}">${IC.spk}<b>${k+1}</b></button>`:`<button class="mt hz" data-h="${esc(w.h)}" data-s="l">${esc(w.h)}</button>`).join('')}</div><div>${B.map(w=>lm?`<button class="mt hz" data-h="${esc(w.h)}" data-s="r" style="font-size:24px">${esc(w.h)}</button>`:`<button class="mt" data-h="${esc(w.h)}" data-s="r">${esc(w.m)}</button>`).join('')}</div></div>`;
    let sel=null,left=q.ws.length,err=0;box.querySelectorAll('.mt').forEach(b=>b.onclick=()=>{if(L.lock)return;if(b.dataset.s==='l')say(b.dataset.h);
      if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');return}
      if(sel.dataset.h===b.dataset.h){[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('done')});sel=null;if(--left===0)answer(err<2,null,q,err);else beep('ok')}
      else{err++;const s=sel;sel=null;[s,b].forEach(x=>x.classList.add('bad'));beep('no');setTimeout(()=>[s,b].forEach(x=>x.classList.remove('bad','sel')),420)}});return}
  if(q.t==='order'){const toks=q.s[0].split(' ').map((x,i)=>({x,i}));let A=[],B=shuf(toks);if(B.length>1&&B.every((v,i)=>v.i===i))B.reverse();
    const r=()=>{box.innerHTML=`<div class="lq">Sắp xếp thành câu: «${esc(q.s[2])}»</div><div class="line hz">${A.map((t,k)=>`<button class="tok" data-a="${k}">${esc(t.x)}</button>`).join('')}</div><div class="pick hz">${B.map((t,k)=>`<button class="tok" data-b="${k}">${esc(t.x)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(L.lock)return;const t=B.splice(+b.dataset.b,1)[0];A.push(t);say(t.x);r()});
      box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(L.lock)return;B.push(A.splice(+b.dataset.a,1)[0]);r()});
      if(!L.lock){foot('','',B.length?'':'Kiểm tra');L.go=()=>answer(A.map(t=>t.x).join('')===q.s[0].replace(/ /g,''),null,q)}};r()}}
function answer(ok,b,q,err){if(L.lock)return;L.lock=true;const bs=$('lesIn').querySelectorAll('.lo');if(b)b.classList.add(ok?'ok':'no');if(!ok&&q.a!=null&&bs[q.a])bs[q.a].classList.add('ok');
  const w=q.w,info=w?`<span class="hz">${esc(w.h)}</span> ${esc(w.p)} · ${esc(w.m)}`:q.s?`<span class="hz">${esc(q.s[0].replace(/ /g,''))}</span> · ${esc(q.s[1])}`:'';
  if(ok){L.okN++;L.combo++;L.best=Math.max(L.best,L.combo);beep('ok');foot('ok',`<b>${pick(['Tuyệt vời!','Chính xác!','Giỏi quá!','太棒了! Quá đỉnh!','Đúng rồi!'])}</b><div>${info}</div>`,'Tiếp tục');if(w)say(w.h)}
  else{L.combo=0;L.mist++;L.hearts--;beep('no');if(q.w)miss(q.w);L.qs.push(q);foot('no',`<b>${q.t.endsWith('match')?'Ghép sai '+err+' lần':'Chưa đúng'}</b><div>${info?'Đáp án: '+info:'Câu này sẽ quay lại cuối bài.'}</div>`,L.hearts>0?'Đã hiểu':'Xem kết quả')}
  lesTop();L.go=()=>{clearTimeout(AT);if(L.hearts<=0)return lesEnd(false);L.i++;lesQ()};const myL=L,myI=L.i;autoNext(()=>{if(L===myL&&L.i===myI&&L.lock&&L.hearts>0)L.go()},ok)}
function lesEnd(win){const key=L.node.k;
  if(win){const st=L.mist===0?3:L.mist<=2?2:1;S.les[key]=Math.max(S.les[key]||0,st);L.ws.forEach(w=>{S.box[w.h]=Math.max(S.box[w.h]||0,st===3?2:1);if(!S.due[w.h])S.due[w.h]=today0()+864e5});const xp=(L.boss?30:10)+st*5;gain(xp);beep('win');
    const cp=L.boss?cupOf(L.lv,L.node.ti):null;
    $('lesIn').innerHTML=`<div class="res">${cp?`<div class="cupwin t-${cp.t}"><div class="rays"></div>${cupSvg()}<i class="sp" style="--l:8%;--t:22%">★</i><i class="sp" style="--l:86%;--t:16%;--d:.5s">★</i><i class="sp" style="--l:14%;--t:72%;--d:1s">✦</i><i class="sp" style="--l:82%;--t:68%;--d:1.4s">✦</i></div><span class="tier t-${cp.t}">${CUPN[cp.t]}</span><h2>Bạn nhận cúp chặng ${L.node.ti+1}!</h2><p class="muted" style="margin:0">${esc(TOP[L.lv][L.node.ti].t)} · ${cp.s} / ${cp.m} sao cả chặng${cp.t!=='g'?' · làm lại các bài để nâng lên '+(cp.t==='b'?'cúp bạc':'cúp vàng'):''}</p>`:`<svg class="pd"><use href="#mascot"/></svg><div class="seal2 hz">${st===3?'优':st===2?'良':'过'}</div><h2>${st===3?'Hoàn hảo!':st===2?'Làm tốt lắm!':'Hoàn thành bài!'}</h2>`}<div class="bigstars">${[1,2,3].map(k=>STAR(st>=k)).join('')}</div><div class="rstats"><div><b>+${xp}</b><span>XP</span></div><div><b>${Math.round(L.total/(L.total+L.mist)*100)}%</b><span>chính xác</span></div><div><b>${L.best}</b><span>đúng liên tiếp</span></div></div>${st<3?'<p class="muted">Làm lại không sai câu nào để đạt 3 sao.</p>':''}</div>`;
    $('lesBar').style.width='100%';foot('ok','','Tiếp tục');L.go=closeLes}
  else{beep('no');$('lesIn').innerHTML=`<div class="res"><svg class="pd"><use href="#mascot"/></svg><h2>${L.boss?'Chưa qua ải!':'Hết tim rồi!'}</h2><p class="muted" style="max-width:44ch">Đừng nản: mỗi lần sai là một lần nhớ lâu hơn. Xem lại thẻ từ mới rồi thử lại nhé.</p><div class="intro" style="width:100%">${L.ws.map(w=>`<button class="ic" data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><b>${esc(w.p)}</b><small>${esc(w.m)}</small></button>`).join('')}</div></div>`;foot('no','','Thử lại');L.go=()=>startLesson(L.lv,L.idx)}}
function closeLes(){$('les').classList.add('hide');document.body.style.overflow='';L=null;pathRender();home()}
$('lesGo').onclick=()=>{if(L&&L.go)L.go()};
$('lesX').onclick=()=>{if(!L)return;if(L.i===0||L.quit||$('lesGo').textContent==='Tiếp tục'&&L.i>=L.qs.length){closeLes();return}L.quit=1;toast('Bấm ✕ lần nữa để thoát (tiến độ bài sẽ mất)');setTimeout(()=>{if(L)L.quit=0},3000)};
addEventListener('keydown',e=>{if(!L||$('les').classList.contains('hide'))return;if(e.key==='Enter'&&!$('lesGo').classList.contains('hide')){e.preventDefault();$('lesGo').click();return}if(/^[1-4]$/.test(e.key)){const b=$('lesIn').querySelectorAll('.lo')[+e.key-1];if(b)b.click()}if(e.key==='Escape')$('lesX').click()});

/* ================= grammar ================= */
let gI=0;
function gRender(i){gI=i;const g=GR[S.lv];$('gT').textContent='Ngữ pháp HSK '+S.lv;
  $('glist').innerHTML=g.map((x,k)=>`<button data-k="${k}" aria-pressed="${k===i}" class="${S.gok[S.lv+'-'+k]?'ok':''}"><span class="hz">${S.gok[S.lv+'-'+k]?'✓':cnum(k)}</span>${esc(x.t)}</button>`).join('');
  const x=g[i],opts=shuf(x.q[1].map((o,k)=>({o,k})));
  $('gdet').innerHTML=`<h2 style="font-size:clamp(24px,3vw,32px);font-weight:800">${esc(x.t)}</h2><div class="formula">${x.f.map(p=>`<span class="${/[一-鿿]/.test(p)&&!/[a-zà-ỹ]/i.test(p)?'k':''}">${esc(p)}</span>`).join('<b class="muted">+</b>')}</div><p style="margin:0">${esc(x.d)}</p>
   <div class="exs">${x.ex.map(e=>`<div class="ex"><button class="spk" data-say="${esc(e[0])}" aria-label="Nghe">${IC.spk}</button><div><div class="hz">${esc(e[0])}</div><div class="p">${esc(e[1])}</div><div class="v">${esc(e[2])}</div></div></div>`).join('')}</div>
   <div class="gq"><h3>Đố nhanh</h3><p class="hz" style="font-size:20px;margin:0 0 10px">${esc(x.q[0])}</p><div class="lopts" style="grid-template-columns:minmax(0,1fr)">${opts.map((o,k)=>`<button class="lo" data-c="${o.k===0?1:0}"><kbd>${k+1}</kbd><span class="hz" style="font-size:20px">${esc(o.o)}</span></button>`).join('')}</div><div class="fb" id="gFb"></div>
   <div class="fcbar">${i>0?'<button class="btn" data-g="-1">Điểm trước</button>':''}<span class="grow"></span>${i<g.length-1?'<button class="btn p" data-g="1">Điểm tiếp theo</button>':''}</div></div>`}
$('glist').onclick=e=>{const b=e.target.closest('button');if(b){gRender(+b.dataset.k);if(innerWidth<820)$('gdet').scrollIntoView({behavior:'smooth'})}};
$('gdet').onclick=e=>{const n=e.target.closest('[data-g]');if(n){gRender(gI+ +n.dataset.g);return}const b=e.target.closest('.lo');if(!b||b.parentNode.dataset.done)return;b.parentNode.dataset.done=1;const ok=b.dataset.c==='1';b.classList.add(ok?'ok':'no');if(!ok)b.parentNode.querySelector('[data-c="1"]').classList.add('ok');beep(ok?'ok':'no');
  $('gFb').className='fb '+(ok?'ok':'no');$('gFb').textContent=(ok?'Chính xác! ':'Chưa đúng. ')+GR[S.lv][gI].q[2];if(ok){gain(5);S.gok[S.lv+'-'+gI]=1;save();const k=gI;$('glist').children[k].classList.add('ok');$('glist').children[k].querySelector('.hz').textContent='✓'}};

/* ================= radicals & tips ================= */
$('famg').innerHTML=`<button class="fc2 root" data-say="青"><span class="hz">青</span><b style="color:#ffb3ab">qīng</b><small>xanh · phần chỉ âm</small></button>`+FAM.map(f=>`<button class="fc2" data-say="${f[0]}"><span class="hz">${f[0].replace(f[1]==='讠'?'请':'','')}${''}</span><b>${f[2]}</b><small>${f[3]}</small></button>`).join('');
document.querySelectorAll('#famg .fc2:not(.root) .hz').forEach((el,i)=>{el.innerHTML=`<em>${FAM[i][1]}</em>青`;el.setAttribute('aria-label',FAM[i][0])});
$('tips').innerHTML=TIPS.map(t=>`<div class="tip"><span class="hz">${t[0]}</span><div><b>${t[1]}</b><p>${t[2]}</p></div></div>`).join('');
$('hv').innerHTML=HV.map(h=>`<button data-say="${h[0]}"><span class="hz">${h[0]}</span><b>${h[1]}</b></button>`).join('');
$('stories').innerHTML=STO.map(s=>`<div class="story"><div class="eq hz"><span>${s[0]}</span><i>+</i><span>${s[1]}</span><i>=</i><button class="res2 hz" data-say="${s[2]}" style="border:0;background:none;padding:0;font-size:40px;font-weight:700;color:var(--red)">${s[2]}</button></div><p>${s[3]}</p></div>`).join('');
function radRender(){const q=$('radQ').value.trim().toLowerCase();$('rads').innerHTML=RAD.filter(r=>!q||(r.join(' ').toLowerCase().includes(q))).map(r=>`<div class="rad"><span class="r hz">${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small><div class="ex2 hz">${[...r[3]].map(c=>`<button data-say="${c}" aria-label="Nghe ${c}">${c}</button>`).join('')}</div></div></div>`).join('')||'<p class="muted">Không tìm thấy bộ thủ nào.</p>'}
$('radQ').oninput=radRender;radRender();
$('radPlay').onclick=()=>setTimeout(()=>pickGame('cg'),50);

/* ================= games ================= */
let G='rain',R=null,MG=null,CG=null,mgIv=0,cgIv=0;
function gameBest(){const b=S.best;$('bRain').textContent=b['rain'+S.lv]?'Kỷ lục HSK '+S.lv+': '+b['rain'+S.lv]+' điểm':'';$('bMg').textContent=b['mg'+S.lv]?'Kỷ lục HSK '+S.lv+': '+b['mg'+S.lv]+' giây':'';$('bCg').textContent=b.cg?'Kỷ lục: '+b.cg+' chữ':'';$('bTn').textContent=b.tn?'Kỷ lục: '+b.tn+' chữ':''}
function pickGame(g){G=g;document.querySelectorAll('.gcard').forEach(c=>c.setAttribute('aria-pressed',c.dataset.g===g));$('gRain').classList.toggle('hide',g!=='rain');$('gMg').classList.toggle('hide',g!=='mg');$('gCg').classList.toggle('hide',g!=='cg');$('gTn').classList.toggle('hide',g!=='tn');gamesStop();if(g==='mg')mgStart()}
$('games').onclick=e=>{const c=e.target.closest('.gcard');if(c)pickGame(c.dataset.g)};
function gamesStop(){if(R&&R.run){R.run=false;$('rainOver').classList.remove('hide');$('rainMsg').textContent='Đã tạm dừng.'}clearInterval(mgIv);if(CG&&CG.on){CG.on=false;clearInterval(cgIv);$('cgGo').textContent='Bắt đầu 60 giây'}if(typeof tnStop==='function')tnStop(false)}
function rainHud(){$('rScore').textContent=R.score;$('rLives').innerHTML=HEART.repeat(R.lives)+`<span class="lost">${HEART.repeat(3-R.lives)}</span>`;$('rCombo').textContent=R.combo>=3?'Liên tiếp ×'+R.combo:''}
function rainStart(){document.querySelectorAll('#stage .drop').forEach(d=>d.remove());R={score:0,lives:3,combo:0,speed:42,run:true,last:performance.now(),drop:null};$('rainOver').classList.add('hide');rainHud();rainNext();requestAnimationFrame(rainTick)}
function rainNext(){const w=pick(W[S.lv]),o=mc(w,W[S.lv],'m'),el=document.createElement('div');el.className='drop hz';el.textContent=w.h;el.style.left=(14+Math.random()*72)+'%';$('stage').appendChild(el);R.drop={w,el,y:-90};R.o=o;
  $('rainOpts').innerHTML=o.map((x,k)=>`<button class="lo" data-k="${k}"><kbd>${k+1}</kbd>${esc(x.m)}</button>`).join('')}
function rainTick(t){if(!R||!R.run)return;const dt=Math.min(.05,(t-R.last)/1000);R.last=t;const d=R.drop;if(d){d.y+=R.speed*dt;d.el.style.transform=`translateY(${d.y}px)`;if(d.y>$('stage').clientHeight-150)rainHit(false,null)}requestAnimationFrame(rainTick)}
function rainHit(ok,btn){const d=R.drop;if(!d)return;R.drop=null;const el=d.el;el.style.setProperty('--y',d.y+'px');
  if(ok){R.combo++;R.score+=10+R.combo*2;R.speed=Math.min(220,R.speed*1.07);beep('ok');say(d.w.h);el.classList.add('pop');gain(1)}
  else{R.combo=0;R.lives--;beep('no');miss(d.w);el.classList.add('fall','pop');toast(d.w.h+' · '+d.w.p+' = '+d.w.m)}
  if(btn)btn.classList.add(ok?'ok':'no');setTimeout(()=>el.remove(),400);rainHud();
  if(R.lives<=0){R.run=false;const k='rain'+S.lv,best=S.best[k]||0;if(R.score>best){S.best[k]=R.score;save()}gameBest();$('rainOver').classList.remove('hide');$('rainOver').querySelector('h3').textContent='Kết thúc: '+R.score+' điểm';$('rainMsg').textContent=R.score>best&&R.score?'Kỷ lục mới!':'Kỷ lục: '+best+' điểm';$('rainGo').textContent='Chơi lại';beep('win');return}
  setTimeout(()=>{if(R.run)rainNext()},ok?250:500)}
$('rainGo').onclick=rainStart;
$('rainOpts').onclick=e=>{const b=e.target.closest('.lo');if(!b||!R||!R.run||!R.drop)return;rainHit(R.o[+b.dataset.k]===R.drop.w,b)};
addEventListener('keydown',e=>{if(G==='rain'&&R&&R.run&&/^[1-4]$/.test(e.key)&&!$('v-tro-choi').classList.contains('hide')){const b=$('rainOpts').children[+e.key-1];if(b)b.click()}});
function mgStart(){clearInterval(mgIv);const ws=shuf(W[S.lv]).slice(0,6),tiles=shuf([...ws.map(w=>({k:w.h,t:w.h,z:1})),...ws.map(w=>({k:w.h,t:w.m,z:0}))]);MG={left:6,t0:performance.now(),sel:null,err:0};
  $('mgGrid').innerHTML=tiles.map(x=>`<button class="mt ${x.z?'hz':''}" data-k="${esc(x.k)}" data-z="${x.z}">${esc(x.t)}</button>`).join('');$('mgMsg').textContent='Chọn một chữ rồi chọn nghĩa của nó';
  mgIv=setInterval(()=>{$('mgTime').textContent=((performance.now()-MG.t0)/1000).toFixed(1)+' giây'},100)}
$('mgGo').onclick=mgStart;
$('mgGrid').onclick=e=>{const b=e.target.closest('.mt');if(!b||!MG||b.classList.contains('done'))return;if(b.dataset.z==='1')say(b.dataset.k);const s=MG.sel;
  if(!s||s.dataset.z===b.dataset.z){if(s)s.classList.remove('sel');MG.sel=b;b.classList.add('sel');return}
  MG.sel=null;if(s.dataset.k===b.dataset.k){[s,b].forEach(x=>{x.classList.remove('sel');x.classList.add('done')});beep('ok');if(--MG.left===0){clearInterval(mgIv);const t=+((performance.now()-MG.t0)/1000+MG.err*2).toFixed(1),k='mg'+S.lv,best=S.best[k];if(!best||t<best){S.best[k]=t;save()}gameBest();$('mgTime').textContent=t+' giây';$('mgMsg').textContent=(MG.err?`(đã cộng ${MG.err*2} giây phạt) `:'')+(!best||t<best?'Kỷ lục mới!':'Kỷ lục: '+best+' giây');gain(8);beep('win')}}
  else{MG.err++;[s,b].forEach(x=>x.classList.add('bad'));beep('no');setTimeout(()=>[s,b].forEach(x=>x.classList.remove('bad','sel')),420)}};
function cgStart(){clearInterval(cgIv);CG={score:0,end:performance.now()+60000,on:true,lock:false};$('cgScore').textContent=0;$('cgInfo').textContent='';$('cgGo').textContent='Đang chơi…';cgNext();cgIv=setInterval(cgTick,200)}
function cgTick(){const s=Math.max(0,Math.ceil((CG.end-performance.now())/1000));$('cgTime').textContent=s+' giây';if(s<=0){CG.on=false;clearInterval(cgIv);const best=S.best.cg||0;if(CG.score>best){S.best.cg=CG.score;save()}gameBest();$('cgInfo').className='fb ok';$('cgInfo').textContent=`Hết giờ! Bạn ghép đúng ${CG.score} chữ. `+(CG.score>best?'Kỷ lục mới!':'Kỷ lục: '+best);$('cgGo').textContent='Chơi lại';$('cgOpts').innerHTML='';beep('win')}}
function cgNext(){const c=pick(COMP),o=shuf([c,...shuf(COMP.filter(x=>x[0]!==c[0])).slice(0,3)]);CG.c=c;CG.o=o;CG.lock=false;$('cgQ').innerHTML=`<span>${c[1]}</span><i>+</i><span>${c[2]}</span><i>=</i><span class="q">?</span>`;$('cgOpts').innerHTML=o.map((x,k)=>`<button class="lo" data-k="${k}"><kbd>${k+1}</kbd><span class="hz big">${x[0]}</span></button>`).join('')}
$('cgGo').onclick=()=>{if(!CG||!CG.on)cgStart()};
$('cgOpts').onclick=e=>{const b=e.target.closest('.lo');if(!b||!CG||!CG.on||CG.lock)return;CG.lock=true;const x=CG.o[+b.dataset.k],ok=x===CG.c,c=CG.c;b.classList.add(ok?'ok':'no');$('cgQ').querySelector('.q').textContent=c[0];
  if(ok){CG.score++;$('cgScore').textContent=CG.score;beep('ok');gain(1)}else{beep('no');$('cgOpts').children[CG.o.indexOf(c)].classList.add('ok')}
  $('cgInfo').className='fb '+(ok?'ok':'no');$('cgInfo').textContent=`${c[1]} + ${c[2]} = ${c[0]} (${c[3]}) · ${c[4]}`;setTimeout(()=>{if(CG.on)cgNext()},ok?600:1200)};
$('cgOpts').innerHTML=COMP.slice(0,4).map((x,k)=>`<button class="lo" disabled><kbd>${k+1}</kbd><span class="hz big">${x[0]}</span></button>`).join('');

/* ================= mock tests ================= */
let T=null,tIv=0,tKind='q';const SECN=lv=>['Nghe','Đọc hiểu',lv>=3?'Viết':'Ngữ âm'];
/* cấu trúc đề HSK 2.0 thật: số câu từng phần, thời gian (phút), thang điểm */
const FULL={1:{n:[20,20,0],min:40,max:200},2:{n:[35,25,0],min:55,max:200},3:{n:[40,30,10],min:90,max:300},4:{n:[45,40,15],min:105,max:300}};
function testHome(){if(T&&!T.done&&T.lv===S.lv)return;clearInterval(tIv);T=null;const lv=S.lv,F=FULL[lv],full=tKind==='f',min=full?F.min:lv<=2?15:25;
  $('tBox').innerHTML=`<div class="vh"><div><h1>Thi thử HSK ${lv}</h1><p>Đề được tạo ngẫu nhiên từ từ vựng, mẫu câu và bài đọc của cấp này, mỗi lần làm là một đề mới. Không hiện đáp án cho đến khi nộp bài.</p></div></div>
  <div class="tstart"><div class="tcover"><h2>Đề thi thử HSK ${lv}</h2><div class="seg tkind" id="tKind"><button data-k="q" aria-pressed="${!full}">Đề nhanh · 27 câu</button><button data-k="f" aria-pressed="${full}">Đề chuẩn HSK ${lv}</button></div>
  <div class="tparts">${full?`<div><span>Phần 1 · Nghe</span><b>${F.n[0]} câu</b></div><div><span>Phần 2 · Đọc hiểu</span><b>${F.n[1]} câu</b></div>${F.n[2]?`<div><span>Phần 3 · Viết</span><b>${F.n[2]} câu</b></div>`:''}<div><span>Thời gian</span><b>${min} phút</b></div><div><span>Thang điểm</span><b>${F.max} · đạt từ ${F.max*.6}</b></div>`:`<div><span>Phần 1 · Nghe</span><b>10 câu</b></div><div><span>Phần 2 · Đọc hiểu</span><b>12 câu</b></div><div><span>Phần 3 · ${lv>=3?'Viết (sắp xếp câu)':'Ngữ âm (pinyin)'}</span><b>5 câu</b></div><div><span>Thời gian</span><b>${min} phút</b></div>`}</div><p style="margin:0;opacity:.9">${full?`Số câu, số phần và thời gian theo đề HSK ${lv} thật; mỗi phần tính 100 điểm.`:'Đạt từ 60% trở lên là qua.'} Nên làm ở nơi yên tĩnh và bật loa.</p><button class="btn w big" id="tGo" style="justify-self:start">Bắt đầu làm bài</button></div>
  <div><h3 style="font-size:19px;font-weight:800;margin-bottom:10px">Kết quả của bạn</h3><div class="tlvls">${[1,2,3,4].map(l=>`<button class="tl" data-l="${l}" aria-pressed="${l===lv}"><b>HSK ${l}</b><small>${S.test[l]!=null?'Cao nhất: '+S.test[l]+'% '+(S.test[l]>=60?'· Đạt':'· Chưa đạt'):'Chưa thi'}${(S.testF||{})[l]!=null?'<br>Đề chuẩn: '+S.testF[l]+'/'+FULL[l].max:''}</small></button>`).join('')}</div>
  <div class="panel" style="margin-top:12px"><h3>Mẹo làm bài</h3><ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:15px"><li>Phần nghe: đọc trước các lựa chọn, rồi mới bấm nghe.</li><li>Có thể nghe lại, nhưng thi thật chỉ nghe 2 lần, hãy tập nghe tối đa 2 lần.</li><li>Phần đọc: đọc câu hỏi trước, rồi tìm thông tin trong đoạn văn.</li><li>Dùng phím 1–4 để chọn nhanh, phím mũi tên để chuyển câu.</li></ul></div></div></div>`}
$('tBox').onclick=e=>{const t=e.target;const tk=t.closest('#tKind button');if(tk){tKind=tk.dataset.k;testHome();return}if(t.closest('#tGo'))return testStart();const l=t.closest('.tl');if(l){setLv(+l.dataset.l);return}const n=t.closest('[data-j]');if(n){T.i=+n.dataset.j;tRender();return}if(t.closest('#tPrev')){T.i--;tRender();return}if(t.closest('#tNext')){T.i++;tRender();return}
  if(t.closest('#tSub')){const un=T.qs.filter((q,i)=>!tAnswered(i)).length;const b=t.closest('#tSub');if(un&&!b.dataset.c){b.dataset.c=1;b.textContent=`Còn ${un} câu chưa làm, bấm lần nữa để nộp`;return}return tSubmit()}
  if(t.closest('#tAgain'))return testStart();const gl=t.closest('[data-golv]');if(gl){T=null;setLv(+gl.dataset.golv);location.hash='bai-hoc';return}if(t.closest('#tBack')){T=null;testHome();return}
  const o=t.closest('.lo[data-o]');if(o&&T&&!T.done){T.ans[T.i]=+o.dataset.o;tRender();return}
  const q=T&&T.qs[T.i];if(q&&q.ord){const ob=T.ord[T.i];const bb=t.closest('[data-b]'),ba=t.closest('[data-a]');if(bb){const x=ob.B.splice(+bb.dataset.b,1)[0];ob.A.push(x);tRender()}if(ba){ob.B.push(ob.A.splice(+ba.dataset.a,1)[0]);tRender()}}};
const tAnswered=i=>T.qs[i].ord?T.ord[i].B.length===0:T.ans[i]!=null;
function testStart(){const lv=S.lv,ws=W[lv];if(tKind==='f')return testBegin(lv,fullQs(lv),FULL[lv].min,'f');const qs=[];
  shuf(ws).slice(0,5).forEach(w=>{const o=mc(w,ws,'h');qs.push({sec:0,say:w.h,p:'Nghe và chọn chữ Hán đúng',o:o.map(x=>x.h),hz:1,a:o.indexOf(w),exp:`${w.h} ${w.p} · ${w.m}`,w})});
  shuf(SEN[lv]).slice(0,5).forEach(s=>{const o=shuf([s,...shuf(SEN[lv].filter(x=>x!==s)).slice(0,3)]);qs.push({sec:0,say:s[0],p:'Nghe câu và chọn nghĩa đúng',o:o.map(x=>x[2]),a:o.indexOf(s),exp:`${s[0].replace(/ /g,'')} · ${s[2]}`})});
  shuf(ws).slice(0,5).forEach(w=>{const o=mc(w,ws,'m');qs.push({sec:1,big:w.h,p:'Chữ này có nghĩa là gì?',o:o.map(x=>x.m),a:o.indexOf(w),exp:`${w.h} ${w.p} · ${w.m}`,w})});
  const allTok=[...new Set([...Object.values(SEN).flat().flatMap(x=>x[0].split(' ')),...ws.map(w=>w.h)])];
  shuf(SEN[lv].filter(s=>s[0].split(' ').length>=4)).slice(0,3).forEach(s=>{const tk=s[0].split(' '),bi=1+Math.floor(Math.random()*(tk.length-1)),cor=tk[bi],o=shuf([cor,...shuf(allTok.filter(x=>x!==cor&&!tk.includes(x))).slice(0,3)]);qs.push({sec:1,p:'Chọn từ thích hợp điền vào chỗ trống',big2:tk.map((x,i)=>i===bi?'（　　）':x).join(''),o,hz:1,a:o.indexOf(cor),exp:`${s[0].replace(/ /g,'')} · ${s[2]}`})});
  shuf(RD[lv]).slice(0,2).forEach(r=>r.q.forEach(q=>{const o=shuf(q[2]);qs.push({sec:1,pas:r.z,p:q[0],p2:q[1],o,hz:1,a:o.indexOf(q[2][0]),exp:q[2][0]})}));
  if(lv>=3)shuf(SEN[lv]).slice(0,5).forEach(s=>qs.push({sec:2,ord:s,p:'Sắp xếp các từ thành câu hoàn chỉnh',exp:`${s[0].replace(/ /g,'')} · ${s[2]}`}));
  else shuf(ws).slice(0,5).forEach(w=>{const o=pyOpts(w,ws);qs.push({sec:2,big:w.h,p:'Chọn pinyin đúng (chú ý dấu thanh)',o,a:o.indexOf(w.p),exp:`${w.h} ${w.p} · ${w.m}`,w})});
  testBegin(lv,qs,lv<=2?15:25,'q')}
function testBegin(lv,qs,min,kind){T={lv,qs,kind,ans:{},ord:{},i:0,done:false,end:Date.now()+min*60000};
  qs.forEach((q,i)=>{if(q.ord){let B=shuf(q.ord[0].split(' '));if(B.join('')===q.ord[0].replace(/ /g,''))B.reverse();T.ord[i]={A:[],B}}});
  clearInterval(tIv);tIv=setInterval(tTick,1000);tRender();$('tBox').scrollIntoView()}
function fullQs(lv){const ws=W[lv],sens=SEN[lv],F=FULL[lv],qs=[];const cyc=a=>{let i=0,b=shuf(a);return()=>{if(i>=b.length){b=shuf(a);i=0}return b[i++]}};
  const nw=cyc(ws),ns=cyc(sens),ns4=cyc(sens.filter(s=>s[0].split(' ').length>=4)),ex=w=>`${w.h} ${w.p} · ${w.m}`,exs=s=>`${s[0].replace(/ /g,'')} · ${s[2]}`;
  const allTok=[...new Set([...Object.values(SEN).flat().flatMap(x=>x[0].split(' ')),...ws.map(w=>w.h)])];
  const senMean=(sec,listen)=>{const s=ns(),o=shuf([s,...shuf(sens.filter(x=>x!==s)).slice(0,3)]);return Object.assign({sec,p:listen?'Nghe câu và chọn nghĩa đúng':'Câu này nghĩa là gì?',o:o.map(x=>x[2]),a:o.indexOf(s),exp:exs(s)},listen?{say:s[0]}:{big2:s[0].replace(/ /g,'')})};
  const Lq=[()=>{const w=nw(),o=mc(w,ws,'h');return{sec:0,say:w.h,p:'Nghe và chọn chữ Hán đúng',o:o.map(x=>x.h),hz:1,a:o.indexOf(w),exp:ex(w),w}},()=>{const w=nw(),o=mc(w,ws,'m');return{sec:0,say:w.h,p:'Nghe và chọn nghĩa đúng',o:o.map(x=>x.m),a:o.indexOf(w),exp:ex(w),w}},()=>senMean(0,1)];
  for(let i=0;i<F.n[0];i++)qs.push(Lq[i%3]());
  const rdq=shuf(RD[lv]).flatMap(r=>r.q.map(q=>{const o=shuf(q[2]);return{sec:1,pas:r.z,p:q[0],p2:q[1],o,hz:1,a:o.indexOf(q[2][0]),exp:q[2][0]}})),nR=Math.min(rdq.length,Math.round(F.n[1]*.4));
  const Rq=[()=>{const w=nw(),o=mc(w,ws,'m');return{sec:1,big:w.h,p:'Chữ này có nghĩa là gì?',o:o.map(x=>x.m),a:o.indexOf(w),exp:ex(w),w}},
    ()=>{const s=ns4(),tk=s[0].split(' '),bi=1+Math.floor(Math.random()*(tk.length-1)),cor=tk[bi],o=shuf([cor,...shuf(allTok.filter(x=>x!==cor&&!tk.includes(x))).slice(0,3)]);return{sec:1,p:'Chọn từ thích hợp điền vào chỗ trống',big2:tk.map((x,i)=>i===bi?'（　　）':x).join(''),o,hz:1,a:o.indexOf(cor),exp:exs(s),w:WALL[cor]}},
    ()=>senMean(1,0)];
  for(let i=0;i<F.n[1]-nR;i++)qs.push(Rq[i%3]());qs.push(...rdq.slice(0,nR));
  const Wq=[()=>{const s=ns4();return{sec:2,ord:s,p:'Sắp xếp các từ thành câu hoàn chỉnh',exp:exs(s)}},()=>{const w=nw(),o=mc(w,ws,'h');return{sec:2,big2:w.p,p:'Chọn chữ Hán đúng với pinyin',o:o.map(x=>x.h),hz:1,a:o.indexOf(w),exp:ex(w),w}}];
  for(let i=0;i<F.n[2];i++)qs.push(Wq[i%2]());return qs}
function tTick(){if(!T||T.done)return clearInterval(tIv);const s=Math.max(0,Math.round((T.end-Date.now())/1000));const c=document.getElementById('tClock');if(c)c.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s<=0){toast('Hết giờ! Bài đã được nộp tự động');tSubmit()}}
function tRender(){const q=T.qs[T.i],secs=SECN(T.lv);let nav='',last=-1;T.qs.forEach((x,i)=>{if(x.sec!==last){nav+=`<span class="sep">Phần ${x.sec+1} · ${secs[x.sec]}</span>`;last=x.sec}nav+=`<button data-j="${i}" class="${tAnswered(i)?'a':''} ${i===T.i?'c':''}">${i+1}</button>`});
  let body='';if(q.say)body+=`<div class="lbig" style="margin-bottom:14px"><button class="spk xl" data-say="${esc(q.say)}" aria-label="Nghe">${IC.spk}</button><span class="muted">Bấm để nghe</span></div>`;
  if(q.pas)body+=`<div class="tpass hz">${esc(q.pas)}</div>`;if(q.big)body+=`<div class="tbig hz">${esc(q.big)}</div>`;if(q.big2)body+=`<div class="tbig2 hz">${esc(q.big2)}</div>`;
  if(q.ord){const ob=T.ord[T.i];body+=`<div class="line hz">${ob.A.map((x,k)=>`<button class="tok" data-a="${k}">${esc(x)}</button>`).join('')}</div><div class="pick hz">${ob.B.map((x,k)=>`<button class="tok" data-b="${k}">${esc(x)}</button>`).join('')}</div>`}
  else body+=`<div class="lopts" style="margin-top:12px">${q.o.map((x,k)=>`<button class="lo ${T.ans[T.i]===k?'sel2':''}" data-o="${k}" style="${T.ans[T.i]===k?'border-color:var(--ink);background:var(--soft)':''}"><kbd>${'ABCD'[k]}</kbd><span class="${q.hz?'hz':''}" style="${q.hz?'font-size:22px':''}">${esc(x)}</span></button>`).join('')}</div>`;
  $('tBox').innerHTML=`<div class="ttop"><b>HSK ${T.lv} · Phần ${q.sec+1}: ${secs[q.sec]}</b><span>Câu ${T.i+1} / ${T.qs.length}</span><span class="clock" id="tClock">--:--</span></div><div class="tnav">${nav}</div>
   <div class="panel"><div class="lq" style="font-size:clamp(19px,2.4vw,23px);margin-bottom:12px"><span class="${/[一-鿿]/.test(q.p)?'hz':''}">${esc(q.p)}</span>${q.p2?`<div class="muted" style="font-size:15px;font-weight:400">${esc(q.p2)}</div>`:''}</div>${body}
   <div class="tfoot"><div style="display:flex;gap:10px">${T.i>0?'<button class="btn" id="tPrev">Câu trước</button>':''}${T.i<T.qs.length-1?'<button class="btn p" id="tNext">Câu tiếp</button>':''}</div><button class="btn j" id="tSub">Nộp bài</button></div></div>`;tTick()}
addEventListener('keydown',e=>{if(!T||T.done||$('v-kiem-tra').classList.contains('hide'))return;if(e.key==='ArrowRight'&&T.i<T.qs.length-1){T.i++;tRender()}if(e.key==='ArrowLeft'&&T.i>0){T.i--;tRender()}if(/^[1-4]$/.test(e.key)&&T.qs[T.i].o&&T.qs[T.i].o[+e.key-1]!=null){T.ans[T.i]=+e.key-1;tRender()}});
function tSubmit(){if(!T||T.done)return;T.done=true;clearInterval(tIv);const secs=SECN(T.lv),sc=[0,0,0],tot=[0,0,0],wrong=[];
  T.qs.forEach((q,i)=>{tot[q.sec]++;const ok=q.ord?T.ord[i].A.join('')===q.ord[0].replace(/ /g,''):T.ans[i]===q.a;if(ok)sc[q.sec]++;else wrong.push({i,q,mine:q.ord?T.ord[i].A.join('')||'(chưa làm)':T.ans[i]!=null?q.o[T.ans[i]]:'(chưa làm)'})});
  wrong.forEach(x=>{if(x.q.w&&x.mine!=='(chưa làm)')miss(x.q.w)});const full=T.kind==='f',F=FULL[T.lv],secPts=sc.map((v,k)=>tot[k]?Math.round(v/tot[k]*100):null),pts=secPts.reduce((a,v)=>a+(v||0),0);
  const pct=full?Math.round(pts/F.max*100):Math.round((sc[0]+sc[1]+sc[2])/T.qs.length*100),pass=pct>=60,prev=S.test[T.lv];if(prev==null||pct>prev)S.test[T.lv]=pct;if(full){S.testF=S.testF||{};S.testF[T.lv]=Math.max(S.testF[T.lv]||0,pts)}save();gain(pass?(full?40:20):10);beep(pass?'win':'no');
  $('tBox').innerHTML=`<div class="cert"><div><div class="seal3 hz ${pass?'':'f'}">${pass?'合格':'加油'}</div><p class="muted" style="margin:0">Kết quả thi thử</p><h2>HSK ${T.lv} · ${pass?'Đạt, chúc mừng bạn!':'Chưa đạt, cố lên nhé!'}</h2><div class="pct">${full?`${pts}<small style="font-size:.35em;color:var(--mut)"> / ${F.max} điểm</small>`:pct+'%'}</div>${pass&&T.lv<4?`<p class="unlock">Đã vượt ải cuối · mở khóa lộ trình HSK ${T.lv+1}!</p>`:''}<p class="muted">${sc[0]+sc[1]+sc[2]} / ${T.qs.length} câu đúng · ${full?'cần '+F.max*.6+' điểm':'cần 60%'} để qua${prev!=null?' · lần trước cao nhất '+prev+'%':''}</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn p big" id="tAgain">Làm đề mới</button>${pass&&T.lv<4?`<button class="btn j big" data-golv="${T.lv+1}">Học HSK ${T.lv+1}</button>`:''}<button class="btn big" id="tBack">Chọn cấp khác</button></div></div>
   <div style="padding-top:40px">${secs.map((n,k)=>!tot[k]?'':`<div class="secrow"><span>${n}</span><div class="pbar"><i style="width:${tot[k]?sc[k]/tot[k]*100:0}%;background:${tot[k]&&sc[k]/tot[k]>=.6?'var(--jade)':'#e07800'}"></i></div><b>${full?secPts[k]+' đ':sc[k]+'/'+tot[k]}</b></div>`).join('')}
   <p style="font-size:15px;margin-top:14px">${pass?(T.lv<4?`Bạn đã sẵn sàng chuyển sang HSK ${T.lv+1}. Hãy giữ thói quen ôn thẻ từ mỗi ngày.`:'Bạn đã chinh phục HSK 4. Tiếp tục đọc sách báo và hội thoại để lên HSK 5.'):`Hãy ôn lại phần ${secs[sc.map((v,k)=>tot[k]?v/tot[k]:1).indexOf(Math.min(...sc.map((v,k)=>tot[k]?v/tot[k]:1)))]} trước, rồi làm lại đề mới.`}</p></div></div>
   ${wrong.length?`<div class="panel" style="margin-top:16px"><h3>Xem lại ${wrong.length} câu sai</h3><div class="wrong">${wrong.map(w=>`<div><b>Câu ${w.i+1}</b> · ${esc(w.q.p)}<br>Bạn chọn: <span class="hz" style="color:var(--red)">${esc(w.mine)}</span><br>Đáp án: <span class="hz" style="color:var(--jade)">${esc(w.q.exp)}</span></div>`).join('')}</div></div>`:''}`;window.scrollTo(0,0)}

/* ================= dialogues ================= */
let D=null,dPy=false;
function dlgStart(k){k=k||0;const d=DLG[S.lv][k];D={d,k,i:0,log:[],tries:0};$('dPick').innerHTML=DLG[S.lv].map((x,j)=>`<button data-i="${j}" aria-pressed="${j===k}">${esc(x.t)}</button>`).join('');dlgRender();if(!$('v-hoi-thoai').classList.contains('hide'))setTimeout(()=>say(d.l[0][0][0]),300)}
function bubble(m,me){return `<div class="msg ${me?'me':''}"><span class="av hz">${me?'我':esc(D.d.n)}</span><div class="bb"><span class="hz">${esc(m[0])}</span> <button class="mini" data-say="${esc(m[0])}" aria-label="Nghe">${IC.spk}</button>${(dPy||me)?`<div class="p">${esc(m[1])}</div>`:''}${me||dPy?`<div class="v">${esc(m[2])}</div>`:''}</div></div>`}
function dlgRender(){const d=D.d;let h=`<div class="scene"><span class="hz">${esc(d.n)}</span><div><b>${esc(d.t)} · HSK ${S.lv}</b><div class="muted" style="font-size:14px">${esc(d.sc)}</div></div></div>`;
  D.log.forEach(x=>h+=bubble(x.m,x.me));
  if(D.i<d.l.length){const line=d.l[D.i];h+=bubble(line[0],false);const opts=D.opts||(D.opts=shuf(line[1].map((o,k)=>({t:Array.isArray(o)?o[0]:o,k}))));h+=`<div class="reply">${opts.map((o,k)=>`<button class="lo" data-k="${o.k}"><kbd>${k+1}</kbd><span class="hz" style="font-size:20px">${esc(o.t)}</span></button>`).join('')}</div><div class="fb" id="dFb"></div>`}
  else h+=`<div class="res" style="padding:10px 0"><svg class="pd" style="width:120px;height:120px"><use href="#mascot"/></svg><h2 style="font-size:28px">Hoàn thành hội thoại!</h2><p class="muted" style="margin:0">Bạn đã chọn đúng ${D.d.l.length} câu${D.tries?' (sai '+D.tries+' lần)':''}. Chọn tình huống khác ở phía trên.</p><button class="btn p big" id="dAgain">Luyện lại</button></div>`;
  $('chat').innerHTML=h}
$('chat').onclick=e=>{if(e.target.closest('#dAgain')){dlgStart(D.k);return}const b=e.target.closest('.lo');if(!b)return;const line=D.d.l[D.i];
  if(b.dataset.k==='0'){beep('ok');D.log.push({m:line[0]},{m:line[1][0],me:1});D.i++;D.opts=null;gain(3);dlgRender();say(line[1][0][0]);const nx=D.d.l[D.i];if(nx)setTimeout(()=>say(nx[0][0]),1800);$('chat').lastElementChild.scrollIntoView({block:'nearest',behavior:'smooth'})}
  else{D.tries++;beep('no');b.classList.add('no');$('dFb').className='fb no';$('dFb').textContent='Câu này chưa hợp ngữ cảnh. Nghĩa câu hỏi: '+line[0][2]}};
segs('dPy',x=>{dPy=x.m==='1';dlgRender()});segs('dPick',x=>dlgStart(+x.i));

/* ================= accounts, sync, leaderboard =================
   Thứ tự ưu tiên: (1) chạy trong Claude → tài khoản Claude; (2) có cấu hình Firebase trong config.js → đăng nhập Google;
   (3) không có gì → chế độ khách, lưu trên trình duyệt, có Sao lưu / Khôi phục bằng tệp. */
const CFG=window.XUEXI_CONFIG||{};
let BK=null,UID=null,lastPush='',lastBoard='',syncAt=0,boardRows=[],myName='',accMsg='',accMode='guest',FB=null;
const dnum=d=>{if(!d)return 0;const[a,b,c]=String(d).split('-').map(Number);return a*1e4+b*100+c};
function merge(a,b){b=b||{};const o=Object.assign(fresh(a.lv),a);const mx=(x,y)=>{const r=Object.assign({},x||{});for(const k in (y||{})){const v=y[k];if(typeof v!=='number')continue;r[k]=r[k]==null?v:Math.max(r[k],v)}return r};
  ['box','due','les','test','gok','open','wrong','hist','testF'].forEach(k=>{o[k]=mx(a[k],b[k])});o.best={};new Set([...Object.keys(a.best||{}),...Object.keys(b.best||{})]).forEach(k=>{const x=(a.best||{})[k],y=(b.best||{})[k];o.best[k]=x==null?y:y==null?x:(k.startsWith('mg')?Math.min(x,y):Math.max(x,y))});
  o.xp=Math.max(a.xp||0,b.xp||0);o.frz=Math.max(a.frz||0,b.frz||0);const da=dnum(a.day),db=dnum(b.day);if(db>da){o.day=b.day;o.streak=b.streak||0;o.today=b.today||0}else if(db===da){o.streak=Math.max(a.streak||0,b.streak||0);o.today=Math.max(a.today||0,b.today||0)}
  if(typeof b.hideBoard==='boolean')o.hideBoard=b.hideBoard;return o}
const topLv=()=>{let m=1;for(const l of [1,2,3])if(lvPassed(l))m=l+1;return m};
const gatesN=()=>Object.keys(S.les).filter(k=>k.endsWith('-b')&&S.les[k]>0).length;
const wordsN=()=>Object.values(S.box).filter(v=>v>=2).length;
function pushNow(){if(!READY||!BK)return;const js=JSON.stringify(S);if(js!==lastPush){lastPush=js;BK.save(JSON.parse(js)).then(()=>{syncAt=Date.now();accUI()}).catch(()=>{lastPush='';accMsg='Chưa lưu được lên máy chủ, sẽ thử lại khi bạn học tiếp.';accUI()})}
  const row={u:UID,name:myName||'Học viên',xp:S.xp,words:wordsN(),gates:gatesN(),lv:topLv(),at:Date.now()},rk=JSON.stringify([row.xp,row.words,row.gates,row.lv,S.hideBoard,row.name]);
  if(rk!==lastBoard){lastBoard=rk;BK.board(S.hideBoard?null:row).catch(()=>{lastBoard=''})}}
/* backend 1: Claude */
async function claudeBK(){const u=await window.claude.use('user'),db=await window.claude.use('db');if(!u||!db)return null;const id=await u.id();if(!id)return null;let name='';try{const ps=await u.profiles([id]);name=(ps[id]&&ps[id].name)||''}catch(e){}
  return{kind:'claude',id,name,
    async load(){const snap=await db.collection('data/users/'+id).doc('progress').get();if(snap.exists){const r=snap.data();return(r&&r.s)||null}if(snap.metadata&&snap.metadata.fromCache)throw new Error('offline');return null},
    save(s){return db.collection('data/users/'+id).doc('progress').set({s,at:Date.now()})},
    board(row){const d=db.doc('board/'+id);return row?d.set(row):d.delete()},
    watch(cb){const on=s2=>cb(s2.docs.map(d=>Object.assign({u:d.id},d.data())));try{db.collection('board').orderBy('xp','desc').limit(30).onSnapshot(on,()=>{try{db.collection('board').onSnapshot(on,()=>{})}catch(e){}})}catch(e){try{db.collection('board').onSnapshot(on,()=>{})}catch(e2){}}},
    async names(ids){try{return await u.profiles(ids)}catch(e){return{}}}}}
/* backend 2: Firebase (Google sign-in + Firestore) */
async function fbLoad(){if(FB)return FB;const b='https://www.gstatic.com/firebasejs/10.12.2/';const[app,auth,fs]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js'),import(b+'firebase-firestore.js')]);
  const a=app.initializeApp(CFG.firebase);FB={auth,fs,A:auth.getAuth(a),D:fs.getFirestore(a)};return FB}
function fbBK(user){const{fs,D}=FB,id=user.uid;return{kind:'firebase',id,name:user.displayName||(user.email||'').split('@')[0]||'',
  async load(){const s=await fs.getDoc(fs.doc(D,'progress',id));if(!s.exists())return null;const r=s.data().s;return typeof r==='string'?JSON.parse(r):r||null},
  save(s){return fs.setDoc(fs.doc(D,'progress',id),{s:JSON.stringify(s),at:Date.now()})},
  board(row){const d=fs.doc(D,'board',id);return row?fs.setDoc(d,row):fs.deleteDoc(d)},
  watch(cb){fs.onSnapshot(fs.query(fs.collection(D,'board'),fs.orderBy('xp','desc'),fs.limit(30)),s2=>cb(s2.docs.map(d=>Object.assign({u:d.id},d.data()))),()=>{})},
  async names(){return{}},signOut(){return FB.auth.signOut(FB.A)}}}
async function fbSignIn(){try{await fbLoad();await FB.auth.signInWithPopup(FB.A,new FB.auth.GoogleAuthProvider())}catch(e){const c=e&&e.code||'';if(c==='auth/popup-blocked'){try{await FB.auth.signInWithRedirect(FB.A,new FB.auth.GoogleAuthProvider())}catch(e2){}}else if(!/popup-closed|cancelled-popup/.test(c))toast('Chưa đăng nhập được'+(c?' ('+c+')':', kiểm tra mạng'))}}
async function connect(bk){BK=bk;UID=bk.id;myName=bk.name||'';accMode=bk.kind;let done=false;const tm=setTimeout(()=>{if(!done){accMsg='Đang chờ kết nối máy chủ, tiến độ tạm lưu trên máy này.';accUI()}},10000);
  let r=null;try{r=await bk.load()}catch(e){done=true;clearTimeout(tm);accMsg='Chưa kết nối được máy chủ, tiến độ tạm lưu trên máy này.';accUI();return}done=true;clearTimeout(tm);
  if(r)S=merge(S,r);READY=true;accMsg='';lastPush='';lastBoard='';save();pushNow();setLv(S.lv);hdr();muteUI();accUI();
  bk.watch(rows=>{boardRows=rows.map(x=>({id:x.u,name:x.name||'',xp:+x.xp||0,words:+x.words||0,gates:+x.gates||0,lv:+x.lv||1})).sort((a,b)=>b.xp-a.xp).slice(0,30);boardRender();miniBoard()});
  if(!$('v-ho-so').classList.contains('hide'))profRender()}
async function accInit(){
  if(window.claude&&window.claude.use){try{const bk=await claudeBK();if(bk){await connect(bk);return}}catch(e){}}
  if(CFG.firebase&&CFG.firebase.apiKey){accMode='guest-fb';accUI();
    try{await fbLoad();FB.auth.getRedirectResult(FB.A).catch(()=>{});FB.auth.onAuthStateChanged(FB.A,u=>{if(u){if(!READY||UID!==u.uid)connect(fbBK(u))}else if(BK&&BK.kind==='firebase'){READY=false;BK=null;UID=null;myName='';boardRows=[];accMode='guest-fb';accUI();profRender()}})}
    catch(e){accMsg='Không tải được dịch vụ đăng nhập, hãy kiểm tra mạng.';accUI()}return}
  accMode='guest';accUI()}
function accUI(){const a=$('accAv'),n=$('accNm');if(READY){a.textContent=(myName||'H')[0].toUpperCase();n.textContent=myName?myName.split(' ').slice(-1)[0]:'Tôi'}else{a.textContent='?';n.textContent='Khách'}
  if(!$('acc'))return;const t=syncAt?new Date(syncAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}):'',msg=accMsg?`<p style="color:var(--red)">${esc(accMsg)}</p>`:'';
  if(READY)$('acc').innerHTML=`<div class="accrow"><span class="avbig">${esc((myName||'H')[0].toUpperCase())}</span><div><b>${esc(myName||'Học viên')}</b><small class="ok">Đã đăng nhập · tiến độ tự đồng bộ</small></div></div><p>${BK.kind==='claude'?'Tài khoản này gắn với đăng nhập Claude của bạn.':'Tài khoản này gắn với tài khoản Google của bạn.'} Mở trang trên điện thoại hay máy tính khác, đăng nhập cùng tài khoản là học tiếp đúng chỗ.${t?' Đồng bộ lần cuối lúc '+t+'.':''}</p>${msg}${BK.kind==='firebase'?'<div class="setrow"><button class="btn" data-acc="out">Đăng xuất</button></div>':''}`;
  else if(accMode==='guest-fb')$('acc').innerHTML=`<div class="accrow"><span class="avbig">?</span><div><b>Chế độ khách</b><small>Tiến độ đang lưu trên trình duyệt này</small></div></div><p>Đăng nhập để đồng bộ tiến độ giữa điện thoại và máy tính, và có tên trên bảng xếp hạng. Tiến độ đang có ở đây sẽ được gộp vào tài khoản.</p>${msg}<div class="setrow"><button class="btn p" data-acc="in">${IC.google}Đăng nhập bằng Google</button></div>`;
  else $('acc').innerHTML=`<div class="accrow"><span class="avbig">?</span><div><b>Chế độ khách</b><small>Tiến độ lưu trên trình duyệt này</small></div></div><p>Trang chưa bật tài khoản trực tuyến. Muốn học tiếp trên máy khác, hãy bấm <b>Sao lưu tiến độ</b> trong phần Cài đặt bên dưới, rồi mở trang trên máy kia và bấm <b>Khôi phục từ tệp</b>.</p>${msg}`;
  const bn=$('boardNote');if(bn)bn.textContent=READY?(BK.kind==='claude'?'Bảng hiển thị tên tài khoản Claude, cấp độ, số từ và XP của bạn cho những người học khác trên trang này.':'Bảng hiển thị tên tài khoản Google, cấp độ, số từ và XP của bạn cho những người học khác trên trang này.'):'';
  const hm=$('hideMe');if(hm)hm.classList.toggle('hide',!READY)}
$('acc').onclick=e=>{const b=e.target.closest('[data-acc]');if(!b)return;if(b.dataset.acc==='in')fbSignIn();else if(BK&&BK.signOut)BK.signOut().then(()=>toast('Đã đăng xuất. Tiến độ vẫn được giữ trên máy này.'))};
async function boardRender(){const el=$('board');if(!READY){el.innerHTML=`<p class="muted">${accMode==='guest'?'Bảng xếp hạng chưa được bật trên trang này.':'Đăng nhập để xem bảng xếp hạng của những người cùng học.'}</p>`;return}
  if(!boardRows.length){el.innerHTML='<p class="muted">Chưa có ai trên bảng. Học một bài để ghi tên đầu tiên!</p>';return}
  const need=boardRows.filter(r=>!r.name).map(r=>r.id);let ps={};if(need.length&&BK)ps=await BK.names(need);
  el.innerHTML=boardRows.map((r,i)=>{const nm=r.name||(ps[r.id]&&ps[r.id].name)||'Học viên';return `<div class="brow ${r.id===UID?'me':''}"><b class="rk">${i+1}</b><span class="av">${esc(nm[0].toUpperCase())}</span><span class="nm">${esc(nm)}${r.id===UID?' (bạn)':''}<small>HSK ${r.lv} · ${r.words} từ · ${r.gates} ải</small></span><b class="xp">${r.xp} XP</b></div>`}).join('')}

/* ================= từ điển tra nhanh: mọi từ của 4 cấp ================= */
const WALL={};for(const l of [1,2,3,4])W[l].forEach(w=>{if(!WALL[w.h])WALL[w.h]=w});
const SALL=[1,2,3,4].flatMap(l=>(SEN[l]||[]).map(s=>({s,l})));

/* ================= sổ từ sai ================= */
function miss(w){if(!w||!w.h||!WALL[w.h])return;S.wrong=S.wrong||{};S.wrong[w.h]=(S.wrong[w.h]||0)+1}
const wrongList=()=>Object.keys(S.wrong||{}).filter(h=>S.wrong[h]>0&&WALL[h]).sort((a,b)=>S.wrong[b]-S.wrong[a]).map(h=>WALL[h]);

/* ================= hộp thoại dùng chung ================= */
function mdOpen(html,cls){$('mdBody').innerHTML=html;$('md').className='md '+(cls||'');document.body.style.overflow='hidden';$('mdX').focus()}
function mdClose(){$('md').classList.add('hide');if($('les').classList.contains('hide'))document.body.style.overflow='';$('mdBody').innerHTML=''}
$('mdX').onclick=mdClose;$('md').onclick=e=>{if(e.target===$('md'))mdClose()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('md').classList.contains('hide')){e.stopImmediatePropagation();mdClose()}},true);

/* ================= Hanzi Writer: thứ tự nét ================= */
let HWP=null;
function hwLoad(){if(window.HanziWriter)return Promise.resolve(window.HanziWriter);if(HWP)return HWP;HWP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.2/dist/hanzi-writer.min.js';s.onload=()=>res(window.HanziWriter);s.onerror=()=>{HWP=null;rej(new Error('hw'))};document.head.appendChild(s)});return HWP}
/* đổi biến màu (có light-dark) thành rgb thật để thư viện vẽ nét hiểu được */
const css=v=>{const e=document.createElement('i');e.style.color=`var(${v})`;document.body.appendChild(e);const c=getComputedStyle(e).color;e.remove();return c||'#c8281f'};
function hwOpts(size,extra){return Object.assign({width:size,height:size,padding:Math.round(size*.06),strokeColor:inkCol(),radicalColor:css('--red'),outlineColor:css('--line'),drawingColor:inkCol(),highlightColor:css('--jade'),drawingWidth:Math.max(14,size*.05),strokeAnimationSpeed:1.1,delayBetweenStrokes:220,showHintAfterMisses:2,highlightOnComplete:true},extra||{})}

/* ================= trang chi tiết từ ================= */
function radOf(c){const r=RAD.find(x=>x[3].includes(c)||x[0]===c);return r}
function wordDetail(h){const w=WALL[h];if(!w)return;const lvOf=[1,2,3,4].find(l=>W[l].includes(w))||w.l,tp=(TOP[w.l]&&TOP[w.l][w.tp])||null;
  const chars=[...new Set([...w.h].filter(c=>/[一-鿿]/.test(c)))];
  const rel=Object.values(WALL).filter(x=>x!==w&&chars.some(c=>x.h.includes(c))).slice(0,12);
  const sens=SALL.filter(o=>o.s[0].split(' ').includes(w.h)||o.s[0].replace(/ /g,'').includes(w.h)).slice(0,3);
  const hv=HV.find(x=>x[0]===w.h),wc=(S.wrong||{})[w.h]||0,box=S.box[w.h]||0;
  mdOpen(`<div class="wdh"><div><div class="hz wdbig">${esc(w.h)}</div><div class="wdpy">${esc(w.p)}</div><div class="wdmn">${esc(w.m)}</div>
    <div class="wdtags"><span>HSK ${lvOf}</span>${tp?`<span>${esc(tp.t)}</span>`:''}${hv?`<span>Hán Việt: ${esc(hv[1])}</span>`:''}<span>${box>=2?'Đã nhớ':box?'Đang học':'Chưa học'}</span>${wc?`<span class="bad">Sai ${wc} lần</span>`:''}</div>
    <div class="setrow"><button class="btn p" data-say="${esc(w.h)}">${IC.spk}Nghe</button><button class="btn" data-say="${esc(w.h)}" data-r=".55">${IC.slow}Nghe chậm</button></div></div></div>
   <h3 class="wdsec">Thứ tự nét</h3><div class="wdchars">${chars.map((c,i)=>{const r=radOf(c);return `<div class="wdc"><div class="wdhw" id="wdhw${i}" data-c="${esc(c)}"></div><button class="btn" data-anim="${i}">Xem viết nét</button>${r?`<small>Bộ <span class="hz">${esc(r[0])}</span> ${esc(r[1])} · ${esc(r[2])}</small>`:''}</div>`}).join('')}</div>
   ${sens.length?`<h3 class="wdsec">Câu ví dụ</h3><div class="exs">${sens.map(o=>`<div class="ex"><button class="spk" data-say="${esc(o.s[0].replace(/ /g,''))}" aria-label="Nghe">${IC.spk}</button><div><div class="hz">${esc(o.s[0].replace(/ /g,''))}</div><div class="p">${esc(o.s[1])}</div><div class="v">${esc(o.s[2])}</div></div></div>`).join('')}</div>`:''}
   ${rel.length?`<h3 class="wdsec">Từ có chung chữ</h3><div class="wlist">${rel.map(x=>`<button data-wd="${esc(x.h)}"><span class="hz">${esc(x.h)}</span><small>${esc(x.p)} · ${esc(x.m)}</small></button>`).join('')}</div>`:''}`,'wd');
  const ws=[];hwLoad().then(HW=>{chars.forEach((c,i)=>{const el=$('wdhw'+i);if(!el)return;try{ws[i]=HW.create(el,c,hwOpts(132,{showOutline:true,showCharacter:true}))}catch(e){}})}).catch(()=>{document.querySelectorAll('.wdhw').forEach(el=>{el.innerHTML=`<span class="hz">${esc(el.dataset.c)}</span>`;el.classList.add('off')})});
  $('mdBody').onclick=e=>{const a=e.target.closest('[data-anim]');if(a){const wr=ws[+a.dataset.anim];if(wr)wr.animateCharacter();else toast('Chưa tải được dữ liệu nét chữ, kiểm tra mạng');return}const r=e.target.closest('[data-wd]');if(r)wordDetail(r.dataset.wd)};say(w.h)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wd]');if(b&&!b.closest('#mdBody'))wordDetail(b.dataset.wd)});

/* ================= hướng dẫn giọng đọc ================= */
function voiceHelp(auto){if(auto){toast('Máy chưa có giọng đọc tiếng Trung, âm thanh có thể sai. Xem cách cài trong Hồ sơ › Cài đặt.');return}
  mdOpen(`<h2 style="font-size:26px;font-weight:800">Cài giọng đọc tiếng Trung</h2><p class="muted">Trang dùng giọng đọc có sẵn trong máy của bạn. Nếu không nghe được hoặc nghe như giọng Việt đọc chữ Hán, hãy cài giọng tiếng Trung (Quan Thoại) rồi mở lại trình duyệt.</p>
   <div class="vhelp"><div><b>iPhone / iPad</b><p>Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung (Trung Quốc đại lục) → tải một giọng, ví dụ Tingting.</p></div>
   <div><b>Android</b><p>Cài đặt → Hệ thống → Ngôn ngữ → Đầu ra chuyển văn bản thành lời nói → Công cụ của Google → Cài đặt → Cài đặt dữ liệu giọng nói → Tiếng Trung (Quan Thoại).</p></div>
   <div><b>Windows 10 / 11</b><p>Cài đặt → Thời gian và ngôn ngữ → Ngôn ngữ và khu vực → Thêm ngôn ngữ → 中文(中华人民共和国) → đánh dấu "Chuyển văn bản thành giọng nói" → cài xong khởi động lại trình duyệt.</p></div>
   <div><b>Mac</b><p>Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng → Tiếng Trung (Trung Quốc đại lục).</p></div></div>
   <p class="note">Mẹo: Chrome trên máy tính thường có sẵn giọng "Google 普通话" khi có mạng. Sau khi cài, chọn giọng ở Hồ sơ › Cài đặt › Giọng đọc.</p>`)}
function voiceUI(){const sel=$('voiceSel');if(!sel)return;if(!zhList.length){sel.innerHTML='<option>Chưa có giọng tiếng Trung</option>';sel.disabled=true;$('voiceSt').textContent=tts?'Đang dùng giọng đọc của Claude.':'Máy chưa có giọng tiếng Trung: bấm "Cách cài giọng".';$('voiceSt').className='note '+(tts?'':'warn');return}
  sel.disabled=false;sel.innerHTML=zhList.map(v=>`<option value="${esc(v.name)}" ${zh&&zh.name===v.name?'selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('');$('voiceSt').textContent=`Có ${zhList.length} giọng tiếng Trung trên máy.`;$('voiceSt').className='note'}
$('voiceSel').onchange=()=>{S.voice=$('voiceSel').value;save();lv();say('你好，我们一起学习汉语吧')};
$('voiceTest').onclick=()=>say('你好，我们一起学习汉语吧');$('voiceHelpB').onclick=()=>voiceHelp(false);
document.addEventListener('click',e=>{if(e.target.closest('[data-vhelp]'))voiceHelp(false)});

/* ================= sao lưu / khôi phục ================= */
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
$('bkOut').onclick=()=>{const d=new Date(),n=`tien-do-tieng-trung-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;dl(n,JSON.stringify({app:'chinh-phuc-tieng-trung',v:1,at:d.toISOString(),s:S}),'application/json');toast('Đã tải tệp sao lưu. Mở trang trên máy khác và bấm Khôi phục từ tệp.')};
$('bkIn').onclick=()=>$('bkFile').click();
$('bkFile').onchange=async()=>{const f=$('bkFile').files[0];$('bkFile').value='';if(!f)return;try{const j=JSON.parse(await f.text()),s=j&&j.s?j.s:j;if(!s||typeof s!=='object'||!('box' in s)||!('xp' in s))throw 0;S=merge(S,s);save();pushNow();setLv(S.lv);hdr();profRender();toast('Đã khôi phục và gộp tiến độ từ tệp')}catch(e){toast('Tệp không đúng định dạng sao lưu của trang')}};

/* ================= nhắc học mỗi ngày (.ics) ================= */
$('remT').value=S.remT||'20:00';$('remT').onchange=()=>{S.remT=$('remT').value;save()};
$('remIcs').onclick=()=>{const[t1,t2]=($('remT').value||'20:00').split(':'),d=new Date(),p=n=>String(n).padStart(2,'0'),url=location.href.split('#')[0];
  const st=`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(t1)}${p(t2)}00`,now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chinh phuc tieng Trung//VI','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:xuexi-'+Date.now()+'@chinh-phuc-tieng-trung','DTSTAMP:'+now,'DTSTART:'+st,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Học tiếng Trung 15 phút','DESCRIPTION:Giữ chuỗi ngày học! Mở trang: '+url,'URL:'+url,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Đến giờ học tiếng Trung rồi!','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  S.remT=$('remT').value;save();dl('nhac-hoc-tieng-trung.ics',ics,'text/calendar');toast('Mở tệp vừa tải để thêm lời nhắc hằng ngày vào lịch')};
function remindCheck(){if(!S.remT)return;const[h,m]=S.remT.split(':').map(Number),n=new Date(),t=dstr(n);if(n.getHours()*60+n.getMinutes()>=h*60+m&&!(S.day===t&&S.today>0))setTimeout(()=>toast(streakNow()?`Đã đến giờ học! Học một bài để giữ chuỗi ${streakNow()} ngày nhé.`:'Đã đến giờ học! Làm một bài 5 phút nhé.'),1500)}

/* ================= hồ sơ: thành tích, thống kê, sổ từ sai ================= */
function statsRender(){const t=dayN(dstr(new Date())),days=[];for(let i=13;i>=0;i--){const d=new Date(Date.now()-i*864e5);days.push({k:dstr(d),lab:d.getDate()+'/'+(d.getMonth()+1),v:(S.hist||{})[dstr(d)]||0,today:i===0})}
  const max=Math.max(50,...days.map(d=>d.v)),W0=300,H0=130,top=14,bot=22,bw=W0/14,ih=H0-top-bot,sum=days.reduce((a,d)=>a+d.v,0),act=days.filter(d=>d.v>0).length;
  const bars=days.map((d,i)=>{const h=d.v?Math.max(3,d.v/max*ih):0,x=i*bw+3,w=bw-6,y=top+ih-h,r=Math.min(4,h,w/2);const path=h?`M${x} ${top+ih}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${top+ih}Z`:'';
    return `<g class="bar${d.today?' td':''}"><rect x="${i*bw}" y="${top}" width="${bw}" height="${ih}" fill="transparent"/>${path?`<path d="${path}"/>`:''}<title>${d.lab}: ${d.v} XP</title>${i%2===1||d.today?`<text x="${x+w/2}" y="${H0-6}" text-anchor="middle">${d.today?'Nay':d.lab}</text>`:''}</g>`}).join('');
  const goal=top+ih-50/max*ih;
  const all=Object.values(WALL),bx=h=>S.box[h]||0,c=[all.filter(w=>!bx(w.h)).length,all.filter(w=>bx(w.h)>=1&&bx(w.h)<=2).length,all.filter(w=>bx(w.h)>=3&&bx(w.h)<=4).length,all.filter(w=>bx(w.h)>=5).length];
  const due=all.filter(w=>bx(w.h)&&S.due[w.h]&&S.due[w.h]<=Date.now()).length;
  $('stats').innerHTML=`<p class="muted" style="margin:0 0 6px;font-size:14px">XP 14 ngày qua: <b style="color:var(--ink)">${sum} XP</b> · học ${act}/14 ngày</p>
   <svg class="xpc" viewBox="0 0 ${W0} ${H0}" role="img" aria-label="Biểu đồ XP 14 ngày qua: ${days.map(d=>d.lab+' '+d.v).join(', ')}"><line x1="0" x2="${W0}" y1="${top+ih}" y2="${top+ih}" class="base"/><line x1="0" x2="${W0}" y1="${goal}" y2="${goal}" class="goal"/><text x="${W0}" y="${goal-4}" text-anchor="end" class="gl">mục tiêu 50</text>${bars}</svg>
   <div class="achv" style="margin-top:12px"><div><b>${due}</b><span>thẻ cần ôn hôm nay</span></div><div><b>${c[1]}</b><span>từ đang học</span></div><div><b>${c[2]+c[3]}</b><span>từ đã vững (${c[3]} thuộc lòng)</span></div></div>
   <div class="setrow"><button class="btn p" data-go="due">Ôn thẻ đến hạn</button></div>`}
function wrongRender(){const l=wrongList();$('wrongBox').innerHTML=l.length?`<p class="muted" style="margin:0 0 10px;font-size:14px">${l.length} từ bạn hay làm sai. Bấm một từ để xem chi tiết; ôn đúng sẽ tự gạch khỏi sổ.</p><div class="wlist">${l.slice(0,16).map(w=>`<button data-wd="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><small>${esc(w.m)} · sai ${S.wrong[w.h]}</small></button>`).join('')}</div><div class="setrow"><button class="btn p" data-go="wrong">Ôn sổ từ sai</button></div>`:'<p class="muted" style="margin:0">Sổ đang trống. Những từ bạn làm sai trong bài học, luyện tập, trò chơi và thi thử sẽ được ghi vào đây.</p>'}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;fcMode=g.dataset.go;document.querySelectorAll('#fcMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===fcMode));fcInit();location.hash='tu-vung'});
function profRender(){accUI();const stN=Object.values(S.les).reduce((a,b)=>a+(b||0),0);
  $('achv').innerHTML=[[S.xp,'tổng XP'],[wordsN(),'từ đã nhớ'],[gatesN(),'ải chặng đã vượt'],[stN,'sao'],[streakNow(),'ngày liên tiếp'],['HSK '+topLv(),'cấp hiện tại']].map(x=>`<div><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join('');
  $('tbest').innerHTML=[1,2,3,4].map(l=>`<div class="${lvPassed(l)?'ok':''}"><small>Thi HSK ${l}</small><b>${S.test[l]!=null?S.test[l]+'%':'–'}</b>${(S.testF||{})[l]!=null?`<small>đề chuẩn ${S.testF[l]}/${FULL[l].max}</small>`:''}</div>`).join('');
  {let got=0,all=0;$('cups').innerHTML=[1,2,3,4].map(l=>`<div class="cabrow"><b>HSK ${l}</b><div class="cabcups">${(TOP[l]||[]).map((tp,ti)=>{const c=cupOf(l,ti);all++;if(c)got++;return `<div class="cupc t-${c?c.t:'l'}" title="${esc('Chặng '+(ti+1)+': '+tp.t+(c?' · '+CUPN[c.t]:' · chưa nhận'))}">${cupSvg()}<small>${ti+1}</small></div>`}).join('')}</div></div>`).join('');$('cupsT').textContent='Tủ cúp · '+got+' / '+all}
  $('frz').innerHTML=`<span class="ice" aria-hidden="true">冰</span><span><b>${S.frz||0}/2 băng giữ chuỗi</b><small>Học đủ mỗi 7 ngày liên tiếp được tặng 1 băng. Lỡ nghỉ một ngày, băng tự dùng để giữ chuỗi.</small></span>`;
  $('mute2').textContent=S.mute?'Bật âm hiệu':'Tắt âm hiệu';$('hideMe').textContent=S.hideBoard?'Hiện tôi trên bảng xếp hạng':'Ẩn tôi khỏi bảng xếp hạng';
  statsRender();wrongRender();voiceUI();boardRender();$('installB').classList.toggle('hide',!instEv)}
$('mute2').onclick=()=>{S.mute=!S.mute;save();muteUI();profRender()};
$('hideMe').onclick=()=>{S.hideBoard=!S.hideBoard;save();pushNow();profRender();toast(S.hideBoard?'Đã ẩn bạn khỏi bảng xếp hạng':'Bạn đã có mặt trên bảng xếp hạng')};

/* ================= trò chơi: bắt thanh điệu ================= */
let TN=null,tnIv=0;const TNS=['ā','á','ǎ','à'],TNN=['Thanh 1','Thanh 2','Thanh 3','Thanh 4'];
const tnPool=()=>[1,2,3,4].filter(l=>l<=Math.max(S.lv,2)).flatMap(l=>W[l]).filter(w=>toneK(w)>=0);
$('tnOpts').innerHTML=TNS.map((t,k)=>`<button class="lo" data-k="${k}" disabled><kbd>${k+1}</kbd><span class="tmk">${t}</span> ${TNN[k]}</button>`).join('');
function tnStart(){clearInterval(tnIv);TN={score:0,n:0,end:performance.now()+60000,on:true,lock:false};$('tnScore').textContent=0;$('tnInfo').textContent='';$('tnGo').textContent='Đang chơi…';tnNext();tnIv=setInterval(tnTick,200)}
function tnTick(){const s=Math.max(0,Math.ceil((TN.end-performance.now())/1000));$('tnTime').textContent=s+' giây';if(s<=0)tnStop(true)}
function tnStop(fin){if(!TN||!TN.on)return;TN.on=false;clearInterval(tnIv);$('tnGo').textContent=fin?'Chơi lại':'Bắt đầu 60 giây';$('tnOpts').querySelectorAll('.lo').forEach(b=>b.disabled=true);if(!fin)return;const best=S.best.tn||0;if(TN.score>best){S.best.tn=TN.score;save()}gameBest();$('tnInfo').className='fb ok';$('tnInfo').textContent=`Hết giờ! Bạn nghe đúng ${TN.score}/${TN.n} chữ. `+(TN.score>best?'Kỷ lục mới!':'Kỷ lục: '+best);beep('win')}
function tnNext(){TN.w=pick(tnPool());TN.lock=false;$('tnQ').innerHTML=`<span class="q">?</span>`;$('tnOpts').querySelectorAll('.lo').forEach(b=>{b.disabled=false;b.className='lo'});setTimeout(()=>say(TN.w.h,.8),150)}
$('tnGo').onclick=()=>{if(!TN||!TN.on)tnStart()};$('tnPlay').onclick=()=>{if(TN&&TN.on)say(TN.w.h,.75)};
$('tnOpts').onclick=e=>{const b=e.target.closest('.lo');if(!b||!TN||!TN.on||TN.lock)return;TN.lock=true;TN.n++;const k=+b.dataset.k,a=toneK(TN.w),ok=k===a;b.classList.add(ok?'ok':'no');if(!ok){$('tnOpts').children[a].classList.add('ok');miss(TN.w)}
  $('tnQ').innerHTML=`<span>${esc(TN.w.h)}</span><i>${esc(TN.w.p)}</i>`;if(ok){TN.score++;$('tnScore').textContent=TN.score;beep('ok');gain(1)}else beep('no');
  $('tnInfo').className='fb '+(ok?'ok':'no');$('tnInfo').textContent=`${TN.w.h} ${TN.w.p} · ${TN.w.m}`;setTimeout(()=>{if(TN.on)tnNext()},ok?700:1300)};
addEventListener('keydown',e=>{if(G==='tn'&&TN&&TN.on&&/^[1-4]$/.test(e.key)&&!$('v-tro-choi').classList.contains('hide')){const b=$('tnOpts').children[+e.key-1];if(b)b.click()}});

/* ================= PWA: cài như ứng dụng + chạy offline ================= */
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;const b=$('installB');if(b)b.classList.remove('hide')});
$('installB').onclick=async()=>{if(!instEv)return;instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;$('installB').classList.add('hide')};
if('serviceWorker' in navigator&&/^https:|^http:\/\/(localhost|127\.)/.test(location.href))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* chiều cao header thật → các thanh dính (sticky) không bị che */
{const top=document.querySelector('.top');const setH=()=>document.documentElement.style.setProperty('--hdr',top.offsetHeight+'px');setH();new ResizeObserver(setH).observe(top)}

muteUI();gameBest();accUI();
setWrS(wrS,1);$('hwOut').textContent=S.hwOut===false?'Hiện khung mờ':'Ẩn khung mờ';
hdr();tqNew();setLv(S.lv);route();accInit();remindCheck();
}
