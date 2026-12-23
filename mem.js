/* 추억 (심즈4 추억 모드 smsm_memories.ts4script가 쓰는 The Sims 4/smsm_추억/<세이브 번호>.json)
   - 지금 세이브: 모드가 불러올 때·저장할 때 smsm_추억/지금.json {slot}을 씀 → 그 세이브 파일만 보여 줌
   - 모드는 게임을 저장할 때 파일을 새로 읽고 새 추억만 덧붙여요 → 여기서 고친·지운·더한 것은 그대로 남아요
   - 지운 추억은 그 심의 gone에 key를 남겨 같은 사건이 다시 들어오지 않게 해요
   - 날짜는 '게임 N일째'만 적으면 계절 달력(파일 cal)과 그 심 연령(추억·now)으로 나머지를 채움
   - 심은 s4_id(게임 심 번호)로 짝지어요 */
(function(){
const SEA=['봄','여름','가을','겨울'],PW={3:'강',2:'중',1:'약'};
/* 상대가 꼭 있는 추억 / 상대가 없는 추억 (나머지·직접 더한 추억은 있어도 되고 없어도 됨) */
const WITH=new Set('friend bff love lover engage marry divorce breakup kiss woohoo fight cheated_on caught affair widow jilted ask_no ask_refuse propose_no propose_refuse bff_no dump dumped child_born sibling_born grandchild_born nephew_born adopt sibling_adopted family_died mate_in mate_out pregnant p_remarry crush hurt_deep grudge romance_inlaw romance_step mentee mentor'.split(' '));
const NONE=new Set('born born_home born_hospital adopted age age_toddler age_child age_teen age_ya age_adult age_elder grow pregnant_science pregnant_alien died join merge split move p_marry school job fame money home special place play body self oops occult pet life skill promote asp_stage asp_done masterwork dynasty'.split(' '));
/* 아이콘: 추억에 적힌 ic(모드가 정함) → 연결.json(sscc에서 고름) → 기본. 그림은 Electronic Arts/smsm_공용/아이콘/<번호>.png (이 PC) */
const ICON_DEF={"born_home": "b65ecd894d1658cc", "born_hospital": "1572ce132c261c66", "age_toddler": "a1847ddf19ea3be8", "age_child": "ca10865f1fddbf3e", "age_teen": "d435cebaf36bc698", "age_ya": "be62795c4c1d04ac", "age_adult": "810e3a4d4bf15fbc", "age_elder": "566c5f2e67902290", "adopted": "ec4e093cb1550b35", "adopt": "b28c1e1696e2b57b", "pregnant": "4b5e23d510bc76f9", "pregnant_science": "b28c1e1696e2b57b", "child_born": "b28c1e1696e2b57b", "sibling_born": "b28c1e1696e2b57b", "family_died": "32ff5633a557d8ed", "died": "22e281de88774eea", "p_marry": "a8040c17812c7c52", "p_divorce": "b97a363277bb5a96", "mate_in": "7d35e9c0d2b2e8b2", "move": "66a318b404dac312", "friend": "1938d6109bf1d45d", "bff": "5ea9ca81f19f4512", "love": "a87ed788d64cc2e2", "lover": "eb2eab5f7ac07a3f", "kiss": "27b68971f89133b4", "woohoo": "ef4e01230212303b", "engage": "f9de31eb7b5b5355", "marry": "a8040c17812c7c52", "divorce": "b97a363277bb5a96", "dumped": "8d3755a6d8c7a214", "dump": "4bca5cfc8266136b", "fight": "e8f814877d6a4718", "cheated_on": "b884b5dca15256c0", "affair": "2f2bd79266c50add", "widow": "9c5c85632381a8d5", "jilted": "855edd78700cfbbd", "ask_no": "1ca2fbb4c391c212", "propose_no": "91450a56c205a13c", "ask_refuse": "91450a56c205a13c", "money": "f40c409f759555db", "masterwork": "ba6940722d1ed2f6", "dynasty": "3c61541ddeb06b65", "sibling_adopted": "910cf1185f2afbe0", "grandchild_born": "b28c1e1696e2b57b", "nephew_born": "b28c1e1696e2b57b", "mate_out": "7d35e9c0d2b2e8b2", "propose_refuse": "91450a56c205a13c", "bff_no": "1ca2fbb4c391c212", "caught": "2f2bd79266c50add", "p_remarry": "a8040c17812c7c52", "crush": "b505f69d87361710", "hurt_deep": "8c6272e56e16b359", "grudge": "eec6b0c554e68823", "romance_inlaw": "1b724241319d8279", "romance_step": "0cb6add8e65c1786", "mentee": "13cf7437c9954722", "mentor": "13cf7437c9954722", "age_infant": "037d3ac5fd4264a8", "job": "bfe893508b16b25c", "school": "52901024c1b28b59", "univ": "bc25135ef974f4c1", "asp_set": "f97409a4620954e2", "asp_change": "f97409a4620954e2", "grow_trait": "7fdf41d5e03bf989"};
const FB={"a1847ddf19ea3be8":"ca10865f1fddbf3e","037d3ac5fd4264a8":"30f0846c783606f9"};   /* 그림이 없을 때 대신 */
const OLDK={born:'born_home',age:'age_ya',breakup:'dumped'};
const ICO={map:{},url:new Map(),dir:null,tried:false};
async function icoInit(){if(ICO.tried)return;ICO.tried=true;try{const ea=PF.st&&PF.st.ea;if(!ea)return;ICO.dir=await(await ea.getDirectoryHandle('smsm_공용')).getDirectoryHandle('아이콘');
 try{ICO.map=JSON.parse(await(await(await ICO.dir.getFileHandle('연결.json')).getFile()).text()).map||{}}catch(e){}}catch(e){ICO.dir=null}}
function icOf(m){const k=OLDK[m.kind]||m.kind;return(m.icf&&m.ic)||ICO.map[k]||m.ic||ICON_DEF[k]||''}   /* icf = 사건이 정한 아이콘(직업군·나이·죽음 원인…) */
async function icoFill(root){if(!ICO.dir)return;for(const im of(root||document).querySelectorAll('img[data-mic]')){const i=im.dataset.mic;if(!i||im.src)continue;let u=ICO.url.get(i);
 if(!u){try{u=URL.createObjectURL(await(await ICO.dir.getFileHandle(i+'.png')).getFile());ICO.url.set(i,u)}catch(e){u='';ICO.url.set(i,'')}}if(u)im.src=u;else if(FB[i]){im.dataset.mic=FB[i];await icoFill(im.parentNode)}else im.remove()}}
const simByS4=id=>id&&D.sim.find(x=>x.play==S.play&&String(x.s4_id||'')==String(id));
/* 나이 먹기 배지: 생일을 축하함(이정표 아이콘) / 잊혀진 생일(무드렛 아이콘) — 모드 0.23 전에 남은 것도 ref.bday로 */
const BDAY={1:'d7b3b0c4d9448a91',0:'6599b0618fd1d184'};
const ic2Of=m=>m.ic2||(/^age_/.test(m.kind||'')&&m.ref&&m.ref.bday!=null?BDAY[m.ref.bday?1:0]:'');
/* 인물(상대·나)이 있으면 얼굴을 크게, 추억 아이콘은 오른쪽 아래 배지(사건 배지는 왼쪽 아래) · 없으면 아이콘을 크게, 사건 배지는 오른쪽 아래 */
function pvis(m,q,box,bd,click){const ic=icOf(m),b=ic&&ic2Of(m);
 return`<span class="${box} av"${click?` data-a=sim data-id="${q.id}"`:''} title="${esc(nm(q))}"><b>${esc((nm(q)||'?').slice(-2))}</b>${TH(q)}${ic?`<img class="${bd} ibd" data-mic="${ic}" alt="">`:''}${b?`<img class="${bd} lbd" data-mic="${b}" alt="">`:''}</span>`}
function whoOf(m,s){const w=m.who||(m.pic=='me'?'me':'');if(w=='none')return null;if(w=='me')return s||null;return m.other&&simByS4(m.other)||null}
function mvis(m,s){const ic=icOf(m),q=whoOf(m,s);if(q)return pvis(m,q,'mmv','mmbd',true);
 return`<span class=mmv>${ic?`<img data-mic="${ic}" alt="">`:'<i class=mmdot0></i>'}${ic&&ic2Of(m)?`<img class=mmbd data-mic="${ic2Of(m)}" alt="">`:''}</span>`}
/* 타임라인 카드: 큰 아이콘 → 제목 → 나이 (왼쪽 → 오른쪽 시간순) */
function cvis(m,s){const ic=icOf(m),q=whoOf(m,s);if(q)return pvis(m,q,'mtv','mtb',!M.edit);   /* 고치는 중에는 얼굴을 눌러도 그 추억을 고침 */
 return`<span class=mtv>${ic?`<img data-mic="${ic}" alt="">`:'<i class=mtv0></i>'}${ic&&ic2Of(m)?`<img class=mtb data-mic="${ic2Of(m)}" alt="">`:''}</span>`}
function ageTxt(w){w=w||{};return w.age?`${w.age} ${w.aday||'?'}일차`:''}
function whenTip(w){w=w||{};return[w.season?`${w.year?w.year+'년차 ':''}${w.season} ${w.sday||'?'}일`:'',w.day?(w.day>=1?`게임 ${w.day}일째`:`게임 시작 ${1-w.day}일 전`):'',w.hm||''].filter(Boolean).join(' · ')}
const M=window.MEM={sl:{},loaded:false,busy:false,err:'',need:null,files:[],cur:null,ed:null,edit:false,hideWeak:false};
try{M.hideWeak=localStorage.getItem('smsm:memweak')=='1'}catch(e){}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function redraw(){const s=S.sim&&byId("sim",S.sim);if(s&&WIDE()&&document.querySelector(".split .sl")&&pdSet(simView(s))){M.after();return}render();M.after()}
function stripScroll(){document.querySelectorAll('#memsec .mmstrip').forEach(el=>{const k=el.dataset.sid,v=M.sl[k];el.scrollLeft=v==null?el.scrollWidth:v})}
M.after=()=>{stripScroll();icoFill()};
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('mmstrip'))M.sl[t.dataset.sid]=t.scrollLeft},true);
/* PC 마우스 휠을 가로 스크롤로 */
document.addEventListener('wheel',e=>{const t=e.target.closest&&e.target.closest('.mmstrip');if(!t||Math.abs(e.deltaX)>Math.abs(e.deltaY)||t.scrollWidth<=t.clientWidth)return;e.preventDefault();t.scrollLeft+=e.deltaY},{passive:false});M._ico=ICO;
/* 읽기: 새로 읽는 동안에도 앞서 읽은 내용을 그대로 보여 주고, 다 읽으면 한 번에 바꿈 (그사이 「읽는 중…」으로 바뀌지 않게) */
M.init=function(force){if(M.busy)return M._p||Promise.resolve();if(M.loaded&&!force)return Promise.resolve();M.busy=true;
 M._p=(async()=>{let err='',need=null,files=[],cur=null;
 try{if(force)ICO.tried=false;await icoInit();const RT=await playRoot(),h=RT.h;
  if(RT.miss){err=RT.miss;return}
  if(!h){err='게임 폴더(The Sims 4)를 아직 못 찾았어요. 플레이 탭에서 Electronic Arts 폴더를 연결하면 보여요.';return}
  if(await h.queryPermission({mode:'readwrite'})!=='granted'){need=h;return}
  let dir=null;try{dir=await h.getDirectoryHandle('smsm_추억')}catch(e){err='아직 추억 기록이 없어요. (추억 모드를 넣고 게임을 저장하면 생겨요)';return}
  for await(const[n,fh]of dir.entries()){if(fh.kind!='file')continue;
   if(n=='지금.json'){try{cur=String(JSON.parse(await(await fh.getFile()).text()).slot)}catch(e){}continue}
   const m=/^(\d+)\.json$/.exec(n);if(!m)continue;
   try{const d=JSON.parse(await(await fh.getFile()).text());files.push({slot:m[1],fh,d})}catch(e){}}
  files.sort((a,b)=>String(b.d.saved||'').localeCompare(String(a.d.saved||'')))
 }catch(e){err='추억 기록을 못 읽었어요 ('+e.message+')'}finally{M.err=err;M.need=need;M.files=files;M.cur=cur;M.loaded=true;M.busy=false;M._p=null}})();
 return M._p};
M.reset=()=>{M.loaded=false;M.files=[];M.ed=null;ICO.tried=false};
/* 지금 세이브 파일 (없으면 가장 최근에 저장된 파일) */
function curFile(){return M.files.find(f=>f.slot==M.cur)||M.files[0]||null}
const wk=m=>{const w=m.when||{};return[w.day||0,w.hm||'',m.tick||0,m.t||0]};
function cmp(a,b){const x=wk(a),y=wk(b);for(let i=0;i<4;i++){if(x[i]<y[i])return-1;if(x[i]>y[i])return 1}return 0}
/* 게임 N일째 → 계절 달력 + 그 심 연령 */
function derive(d,r,day){const w={day};const c=d.cal;
 if(c&&c.len>0){const L=c.len,Y=4*L;let p=(c.season*L+c.sday-1+(day-c.day))%Y;if(p<0)p+=Y;w.season=SEA[Math.floor(p/L)];w.sday=p%L+1;w.year=Math.floor((day-1)/Y)+1}
 const pts=[];const add=(x)=>{if(x&&x.day&&x.age&&x.aday)pts.push({age:x.age,st:x.day-x.aday+1})};
 (r.mem||[]).forEach(m=>add(m.when));add(r.now);
 let b=null;pts.forEach(q=>{if(q.st<=day&&(!b||q.st>b.st))b=q});
 if(b){w.age=b.age;w.aday=day-b.st+1}
 return w}
function dateTxt(w){w=w||{};return[w.season?`${w.year?w.year+'년차 ':''}${w.season} ${w.sday}일`:'',w.age?`${w.age} ${w.aday}일째`:''].filter(Boolean).join(' · ')}
function dateH(w){w=w||{};const a=w.season?`${w.year?w.year+'년차 ':''}${w.season} ${w.sday||'?'}일`:'',b=w.age?`${w.age} ${w.aday||'?'}일째`:'',c=w.day?`게임 ${w.day}일째`:'';
 return`<b>${esc(a||c||'날짜 없음')}</b><span>${esc([a?c:'',b].filter(Boolean).join(' · '))}${w.hm?' '+esc(w.hm):''}</span>`}
function pmode(m){return WITH.has(m.kind)?'must':NONE.has(m.kind)?'none':'opt'}
function simsOfPlay(){return(window.sims?sims():D.sim.filter(x=>x.play==S.play))}
function form(m,d,r){const w=m.when||{},pm=m.id?pmode(m):'opt';
 const ps=pm=='none'?`<span class="mmlk" title="이 추억은 상대가 없어요">상대 없음</span>`:
  `<input id=mmo class=mmo list=mmol value="${esc(m.oname||'')}" placeholder="${pm=='must'?'상대 (필요)':'상대 (없으면 비우기)'}"><datalist id=mmol>${simsOfPlay().map(q=>`<option value="${esc(nm(q))}">`).join('')}</datalist>`;
 return`<div class=mmf data-id="${esc(m.id||'')}">
 <input id=mmt class=mmtx2 value="${esc(m.text||'')}" placeholder="추억 내용">
 <div class=mmr>${ps}<span class=mmseg>${[3,2,1].map(p=>`<button class="mmp${(m.p||2)==p?' on':''}" data-a=mmpw data-id=${p} title="${p==1?'약 = 알림 없이 기록만':''}">${PW[p]}</button>`).join('')}</span></div>
 <div class=mmr>게임<input id=mmd type=number min=1 value="${esc(w.day||'')}" class=n4>일째<input id=mmh value="${esc(w.hm||'')}" placeholder="시각" class=n4><span id=mmdv class=mut>${esc(dateTxt(w.day?derive(d,r,w.day):{}))}</span></div>
 <div class=mmb>${m.id?`<button class="lk rmx" data-a=mmdel data-id="${esc(m.id)}">삭제</button>`:''}<span style="flex:1"></span><button data-a=mmx>취소</button><button class=pri data-a=mmok>저장</button></div></div>`}
M.sec=function(s){const sh=(t,b)=>`<div class=sh><h3>${t}</h3>${b||''}</div>`;
 if(!M.loaded){M.init().then(redraw);return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">읽는 중…</p></div>`}
 const f=curFile(),r=f&&s.s4_id&&f.d.sims&&f.d.sims[String(s.s4_id)];
 const wkb=`<button class="lk mmwk" data-a=mmweak title="세기 '약'(알림 없이 기록만 한 추억)">${M.hideWeak?'약한 추억 보이기':'약한 추억 숨기기'}</button>`;
 const btn=(window.documentPictureInPicture?`<button data-a=mmwin title="게임 위에 항상 떠 있는 작은 창 — 게임에서 고른 심을 따라가요">추억 창</button>`:'')+(f&&s.s4_id?wkb:'')+(f&&s.s4_id?(M.edit?`<button data-a=mmadd data-id=${s.id}>ADD</button><button data-a=mmedit>완료</button>`:`<button data-a=mmedit>EDIT</button>`):'');
 const tag=f?` <span class=mut style="font-weight:400;font-size:12px" title="게임에 지금 들어 있는 세이브">· 세이브 ${esc(f.slot)}</span>`:'';
 if(M.need)return`<div class=sec id=memsec>${sh('추억')}<p class=emp0><button data-a=mmperm>게임 폴더 허용</button> <span class=mut>추억 기록을 읽고 고치려면 한 번 허용해 주세요</span></p></div>`;
 if(M.err)return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">${esc(M.err)}</p></div>`;
 if(!s.s4_id)return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">게임 심과 이어지지 않은 심이에요. 「가져오기」로 세이브에서 불러오면 이어져요.</p></div>`;
 if(!f)return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">(비었음)</p></div>`;
 const rr=r||{mem:[]},ms=(rr.mem||[]).slice().sort(cmp);
 const row=m=>`<div class="mmc p${m.p||2}${M.edit?' ed':''}${M.ed==m.id?' on':''}"${M.edit?` data-a=mmed data-id="${esc(m.id)}"`:''} title="${esc(whenTip(m.when))}${m.p?' · 세기 '+(PW[m.p]||''):''}">${cvis(m,s)}
  <b class=mtt>${esc(m.text)}${m.oname&&!m.named&&!(m.text||'').includes(m.oname)?` <span class=mmon>— ${esc(m.oname)}</span>`:''}</b>
  <span class=mta>${esc(ageTxt(m.when))||'&nbsp;'}</span>${m.src=='smsm'?'<span class=mtg>직접</span>':m.edited?'<span class=mtg>고침</span>':''}</div>`;
 const edm=M.edit&&M.ed&&M.ed!='new'&&ms.find(m=>m.id==M.ed);
 const vis=ms.filter(m=>!(M.hideWeak&&m.p==1&&M.ed!=m.id));
 const hid=ms.length-vis.length;
 return`<div class="sec${M.edit?' mmedit':''}" id=memsec>${sh('추억 <span class=mut style="font-weight:400;font-size:12px">'+ms.length+'개</span>'+tag,btn)}
 ${M.edit&&M.ed=='new'?form({p:2,when:{}},f.d,rr):''}
 ${vis.length?`<div class=mmstrip data-sid="${esc(s.id)}">${vis.map(row).join('')}</div>`:'<p class="mut emp0">(비었음)</p>'}${edm?form(edm,f.d,rr):''}${hid?`<p class="mut emp0" style="font-size:12px">'약' 추억 ${hid}개 숨김</p>`:''}
 ${M.edit?'<p class="mut mmft">줄을 누르면 고쳐요. 게임을 저장할 때 추억 모드는 새 추억만 덧붙여서, 여기서 고친 것은 그대로 남아요.</p>':''}</div>`};
function readForm(){const v=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
 const day=parseInt(v('mmd'),10),hm=v('mmh');let h=null;if(hm){const m=/^(\d{1,2}):?(\d{2})$/.exec(hm);if(m)h=String(+m[1]).padStart(2,'0')+':'+m[2]}
 const p=+(document.querySelector('.mmp.on')||{dataset:{id:2}}).dataset.id||2;
 return{text:v('mmt'),oname:v('mmo'),p,day:day>0?day:null,hm:h}}
async function write(f,fn){const d=JSON.parse(await(await f.fh.getFile()).text());fn(d);d.app_saved=new Date().toISOString();
 const w=await f.fh.createWritable();await w.write(JSON.stringify(d,null,1));await w.close();f.d=d}
/* 날짜 칸을 바꾸면 나머지(계절·연령)를 바로 보여 줌 */
document.addEventListener('input',e=>{if(e.target.id!='mmd')return;const s=S.sim&&byId('sim',S.sim),f=curFile();if(!s||!f)return;
 const r=(f.d.sims||{})[String(s.s4_id)]||{mem:[]},d=parseInt(e.target.value,10),o=document.getElementById('mmdv');if(o)o.textContent=d>0?dateTxt(derive(f.d,r,d)):''});
M.onClick=async function(a,t){const id=t.dataset.id,s=S.sim&&byId('sim',S.sim);
 switch(a){
 case'mmwin':return W.open();
 case'mmre':M.reset();await M.init(true);return redraw();
 case'mmedit':if(M.edit&&M.ed&&!confirm('고치던 추억을 버릴까요?'))return;M.edit=!M.edit;M.ed=null;return redraw();
 case'mmweak':M.hideWeak=!M.hideWeak;try{localStorage.setItem('smsm:memweak',M.hideWeak?'1':'')}catch(e){}return redraw();
 case'mmperm':try{if(M.need&&await M.need.requestPermission({mode:'readwrite'})==='granted'){M.reset();await M.init(true)}}catch(e){}return redraw();
 case'mmadd':if(M.ed&&M.ed!='new'&&!confirm('고치던 추억을 버릴까요?'))return;M.ed='new';redraw();{const e=document.getElementById('mmt');if(e)e.focus()}return;
 case'mmed':if(M.ed&&M.ed!=id&&!confirm('고치던 추억을 버리고 다른 추억을 열까요?'))return;M.ed=id;redraw();{const e=document.getElementById('mmt');if(e)e.focus()}return;
 case'mmx':M.ed=null;return redraw();
 case'mmpw':t.parentNode.querySelectorAll('.mmp').forEach(b=>b.classList.toggle('on',b===t));return;
 case'mmok':case'mmdel':{if(!s)return;const f=curFile(),k=String(s.s4_id);if(!f)return;const x=readForm(),eid=M.ed;
  if(a=='mmok'){if(!x.text){alert('추억 내용을 적어 주세요.');return}if(!x.day){alert('게임 몇 일째인지 적어 주세요.');return}}
  if(a=='mmdel'&&!confirm('이 추억을 지울까요?\n게임에서 같은 일이 다시 일어나도 이 추억은 다시 생기지 않아요.'))return;
  const q=x.oname&&simsOfPlay().find(z=>nm(z)==x.oname);
  try{await write(f,d=>{d.sims=d.sims||{};const r=d.sims[k]||(d.sims[k]={name:nm(s),mem:[]});r.mem=r.mem||[];
   if(a=='mmdel'){const m=r.mem.find(z=>z.id==id);r.mem=r.mem.filter(z=>z.id!=id);if(m&&m.key){r.gone=r.gone||[];if(!r.gone.includes(m.key))r.gone.push(m.key)}return}
   const old=eid=='new'?null:r.mem.find(z=>z.id==eid);if(eid!='new'&&!old)throw new Error('그 추억을 파일에서 못 찾았어요 (게임에서 방금 바뀌었을 수 있어요 — 다시 열어 주세요)');
   const pm=old?pmode(old):'opt';
   if(pm=='must'&&!x.oname)throw new Error('이 추억은 상대가 있어야 해요.');
   const w=derive(d,r,x.day);if(x.hm)w.hm=x.hm;
   const m=old||{id:'s'+Math.random().toString(36).slice(2,12),kind:'custom',src:'smsm',t:Math.round(Date.now()/1000)};
   m.text=x.text;m.p=x.p;m.when=w;if(old)m.edited=true;
   if(pm!='none'){if(x.oname){if(x.oname!=m.oname){m.oname=x.oname;if(q&&q.s4_id)m.other=String(q.s4_id);else delete m.other}}else{delete m.oname;delete m.other}}
   if(!old)r.mem.push(m)})}
  catch(e){alert('저장 못 했어요: '+e.message);return}
  M.ed=null;return redraw()}
 }};

/* ---------- 추억 창: 게임 위에 항상 떠 있는 작은 창 (Document Picture-in-Picture) ----------
   모드가 쓰는 smsm_추억/실시간.json(지금 고른 심·저장 전 추억)을 1.5초마다 보고 따라감 */
const W={win:null,dir:null,live:null,lt:0,file:null,ft:0,timer:0,weak:false};
try{W.weak=localStorage.getItem('smsm:memwinweak')=='1'}catch(e){}
W.dirOf=async function(ask){const RT=await playRoot();if(!RT.h)throw new Error(RT.miss||'게임 폴더(The Sims 4)를 아직 못 찾았어요. smsm 플레이 탭에서 Electronic Arts 폴더를 연결해 주세요.');
 if(await RT.h.queryPermission({mode:'readwrite'})!=='granted'){if(!ask)return null;if(await RT.h.requestPermission({mode:'readwrite'})!=='granted')return null}
 return await RT.h.getDirectoryHandle('smsm_추억',{create:true})};
W.css=`
.mwroot{position:fixed;inset:0;display:flex;flex-direction:column;font-size:13px;background:var(--wall,#d1b6ad);z-index:50}
.mwh{flex:none;display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--card,#f4f2e3);border-bottom:2px solid var(--blue,#2a60c6)}
.mwh .ph{position:relative;width:42px;height:42px;flex:none;border:1px solid var(--ln);border-radius:50%;overflow:hidden;background:var(--card);display:flex;align-items:center;justify-content:center;color:var(--mut);font-size:12px}
.mwh .ph b{font-weight:400}.mwh .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top}.mwh .ph img:not([src]){visibility:hidden}
.mwh .mwn{flex:1;min-width:0}.mwh .mwn b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mwh .mwn span{display:block;font-size:11px;color:var(--mut)}
.mwh button{height:26px;padding:0 8px;font-size:11px}
.mwb{flex:1;overflow:auto;padding:4px 12px 12px;background:var(--paper,#e9e6cf)}
.mwb .mmi{display:grid;grid-template-columns:40px 1fr;column-gap:10px;row-gap:1px;padding:8px 2px}.mwb .mmv{grid-row:1/3;align-self:start}.mwb .mmdt{grid-column:2;width:auto;flex-direction:row;flex-wrap:wrap;gap:0 6px;align-items:baseline;font-size:11px}.mwb .mmdt b{font-size:11px}.mwb .mmtx{grid-column:2}
.mwnew{display:inline-block;margin-left:4px;padding:0 5px;font-size:10px;color:#fff;background:var(--sel,#e0283f);vertical-align:1px}
.mwf{flex:none;display:flex;gap:8px;align-items:center;padding:5px 12px;font-size:10px;color:var(--mut);background:var(--card,#f4f2e3);border-top:1px solid var(--ln)}.mwf span{flex:1}.mwf button{height:22px;padding:0 7px;font-size:10px}
.mwe{padding:30px 6px;text-align:center;color:var(--mut);line-height:1.6}`;
/* 화면 틀 만들기 (작은 창 문서나 smsm 본창 둘 다) */
W.setup=function(d,embed){const st=d.createElement('style');st.textContent=W.css;d.head.appendChild(st);
 const root=d.createElement('div');root.className='mwroot';
 root.innerHTML=`<div class=mwh></div><div class=mwb></div><div class=mwf><span>게임에서 심을 고르면 따라가요 · 빨간 표시는 저장 전</span>${embed&&window.documentPictureInPicture?'<button data-a=mwpip title="이 창이 게임 뒤로 숨으면: 크롬의 \'항상 위\' 작은 창으로">위에 고정</button>':''}</div>`;
 d.body.appendChild(root);W.root=root;W.doc=d;
 root.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
  if(a=='mwweak'){W.weak=!W.weak;try{localStorage.setItem('smsm:memwinweak',W.weak?'1':'')}catch(x){}W.draw();return}
  if(a=='mwre'){W.lt=0;W.ft=0;W.tick();return}
  if(a=='mwperm'){try{W.dir=await W.dirOf(true);W.need=!W.dir}catch(x){alert(x.message)}W.drawn=0;W.tick();return}
  if(a=='mwpip'){W.open();return}
  if(a=='sim'&&!W.embed){const x=document.createElement('span');x.dataset.a='sim';x.dataset.id=t.dataset.id;x.hidden=true;document.body.appendChild(x);x.click();x.remove();window.focus()}});
 clearInterval(W.timer);W.timer=setInterval(W.tick,1500);W.drawn=0;W.tick()};
W.open=async function(){
 if(!window.documentPictureInPicture){alert('추억 창은 PC 크롬·엣지에서만 돼요.');return}
 if(W.win&&!W.win.closed){W.win.focus();return}
 try{W.dir=await W.dirOf(true);if(!W.dir)return}catch(e){alert(e.message);return}try{await icoInit()}catch(e){}
 let w;try{w=await documentPictureInPicture.requestWindow({width:360,height:620})}catch(e){alert('창을 못 띄웠어요 ('+e.message+')');return}
 W.win=w;W.embed=false;W.lt=0;W.ft=0;W.live=null;W.file=null;
 for(const sh of document.styleSheets){try{const st=w.document.createElement('style');st.textContent=[...sh.cssRules].map(r=>r.cssText).join('\n');w.document.head.appendChild(st)}catch(e){if(sh.href){const l=w.document.createElement('link');l.rel='stylesheet';l.href=sh.href;w.document.head.appendChild(l)}}}
 w.document.title='추억';const b=w.document.createElement('style');b.textContent='html,body{margin:0;height:100%;overflow:hidden}';w.document.head.appendChild(b);
 w.addEventListener('pagehide',()=>{W.win=null;clearInterval(W.timer);if(W.wasEmbed){W.embed=true;W.setup(document,true);W.embedRoot=W.root}});
 if(W.embedRoot){W.embedRoot.remove();W.embedRoot=null}
 W.setup(w.document,false)};
/* 게임 메뉴 '추억 보기'로 열린 창 (주소에 ?memwin) — smsm 본창 자리에 추억 창만 */
W.mount=async function(){if(W.mounted)return;
 let ok=false;try{ok=!!(PF.st&&D.play)}catch(e){}if(!ok){setTimeout(W.mount,400);return}
 W.mounted=1;W.embed=true;W.wasEmbed=true;const app=document.getElementById('app');if(app)app.style.display='none';
 try{await icoInit()}catch(e){}try{W.dir=await W.dirOf(false);W.need=!W.dir}catch(e){W.err=e.message}
 W.setup(document,true);W.embedRoot=W.root};
W.tick=async function(){if(!W.embed&&(!W.win||W.win.closed)){clearInterval(W.timer);W.win=null;return}
 if(!W.dir){if(!W.drawn)W.draw();return}
 if(!ICO.dir&&!W.icoT&&(W.icoN=(W.icoN||0)+1)<20){W.icoT=1;ICO.tried=false;icoInit().then(()=>{W.icoT=0;if(ICO.dir)W.draw()})}
 try{let ch=false;
  try{const f=await(await W.dir.getFileHandle('실시간.json')).getFile();if(f.lastModified!=W.lt){W.lt=f.lastModified;W.live=JSON.parse(await f.text());ch=true}}catch(e){if(!W.live){W.live=null}}
  let slot=W.live&&W.live.slot&&W.live.slot!='None'&&W.live.slot!='unknown'?W.live.slot:null;
  if(!slot){try{slot=String(JSON.parse(await(await(await W.dir.getFileHandle('지금.json')).getFile()).text()).slot)}catch(e){}}
  if(slot){try{const f=await(await W.dir.getFileHandle(slot+'.json')).getFile();const k=slot+':'+f.lastModified;if(k!=W.ft){W.ft=k;W.file=JSON.parse(await f.text());ch=true}}catch(e){if(W.file){W.file=null;ch=true}}}
  if(ch||!W.drawn)W.draw()}catch(e){}};
W.draw=function(){if(!W.root||!W.root.isConnected)return;W.drawn=1;const d=W.doc,L=W.live,F=W.file;
 const H=W.root.querySelector('.mwh'),B=W.root.querySelector('.mwb');
 const top=(ph,name,sub)=>`<div class=ph>${ph||''}</div><div class=mwn><b>${esc(name)}</b><span>${esc(sub)}</span></div><button data-a=mwweak title="세기 '약' 추억">${W.weak?'약 보이기':'약 숨기기'}</button><button data-a=mwre title="다시 읽기">↻</button>`;
 if(!W.dir){H.innerHTML=top('','추억','');B.innerHTML=`<div class=mwe>${W.err?esc(W.err):'게임 폴더를 읽으려면 한 번 허용해 주세요.<br><br><button data-a=mwperm>게임 폴더 허용</button>'}</div>`;return}
 if(!L||!L.sel){H.innerHTML=top('','추억','');B.innerHTML=`<div class=mwe>${L?'게임에서 심을 골라 주세요.':'게임을 켜면 여기에 지금 고른 심의 추억이 나와요.<br>(추억 모드 0.8 이상)'}</div>`;return}
 const sid=String(L.sel),r=(F&&F.sims&&F.sims[sid])||{mem:[]},q=simByS4(sid);
 const drop=new Set((L.drop||[]).filter(x=>String(x[0])==sid).map(x=>x[1]));
 const have=new Set((r.mem||[]).map(m=>m.id));
 let ms=(r.mem||[]).filter(m=>!drop.has(m.id)).map(m=>({m,n:0}));
 (L.pend||[]).forEach(p=>{if(String(p.s)!=sid||have.has(p.m.id))return;let m=p.m;const w=m.when||{};
  if(F&&w.day&&!w.season){const dw=derive(F,Object.assign({},r,{now:L.now||r.now}),w.day);m=Object.assign({},m,{when:Object.assign(dw,w)})}ms.push({m,n:1})});
 ms.sort((a,b)=>cmp(b.m,a.m));
 const all=ms.length;if(W.weak)ms=ms.filter(x=>x.m.p!=1);
 const nw=L.now||{},sub=[F?'세이브 '+(L.slot||''):'',nw.day?'게임 '+nw.day+'일째':'',nw.age?nw.age+' '+nw.aday+'일째':''].filter(Boolean).join(' · ');
 const nmx=L.name||(q?nm(q):r.name)||'?';
 H.innerHTML=top(`<b>${esc(nmx.split(' ').pop().slice(-2))}</b>${q?TH(q)||'':''}`,nmx,sub);
 const st=B.scrollTop;
 B.innerHTML=ms.length?ms.map(({m,n})=>`<div class="mmi p${m.p||2}">${mvis(m)}<div class=mmdt>${dateH(m.when)}</div><div class=mmtx><span class=mmdot></span>${esc(m.text)}${m.oname&&!m.named&&!(m.text||'').includes(m.oname)?` <span class=mmon>— ${esc(m.oname)}</span>`:''}${n?'<span class=mwnew title="게임을 저장하면 기록돼요">저장 전</span>':''}</div></div>`).join('')
  :`<div class=mwe>${all?'약한 추억만 있어요.':'아직 추억이 없어요.'}</div>`;
 B.scrollTop=st;icoFill(d)};
M.win=W;
if(/[?&]memwin/.test(location.search)){document.title='SMSM MEMORIES';W.mount()}
addEventListener('focus',()=>{if(M.loaded&&!M.ed&&!M.busy&&S.tab=='sim'&&S.sim){const sig=()=>M.cur+'|'+M.files.map(f=>f.slot+':'+f.d.saved+'|'+(f.d.app_saved||'')).join(',');const o=sig();M.init(true).then(()=>{if(sig()!==o)redraw()})}});
})();
