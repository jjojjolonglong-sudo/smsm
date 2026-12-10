/* 추억 (심즈4 추억 모드 smsm_memories.ts4script가 쓰는 The Sims 4/smsm_추억/<세이브 번호>.json)
   - 모드는 게임을 저장할 때 파일을 새로 읽고 새 추억만 덧붙여요 → 여기서 고친·지운·더한 것은 그대로 남아요.
   - 지운 추억은 그 심의 gone에 key를 남겨서 같은 사건이 다시 들어오지 않게 해요.
   - 심은 s4_id(게임 심 번호)로 짝지어요. */
(function(){
const SEA=['봄','여름','가을','겨울'],AGE=['아기','영아','유아','어린이','청소년','청년','중년','노년'],PW={3:'강',2:'중',1:'약'};
const M=window.MEM={loaded:false,busy:false,err:'',need:null,files:[],pick:{},ed:null,sid:null,hideWeak:false};
try{M.hideWeak=localStorage.getItem('smsm:memweak')=='1'}catch(e){}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function redraw(){const s=S.sim&&byId('sim',S.sim);if(s&&WIDE()&&document.querySelector('.split .sl')&&pdSet(simView(s)))return;render()}
M.init=async function(force){if(M.busy||(M.loaded&&!force))return;M.busy=true;M.err='';M.need=null;
 try{const RT=await playRoot(),h=RT.h;M.files=[];
  if(RT.miss){M.err=RT.miss;return}
  if(!h){M.err='게임 폴더(The Sims 4)를 아직 못 찾았어요. 플레이 탭에서 Electronic Arts 폴더를 연결하면 보여요.';return}
  if(await h.queryPermission({mode:'readwrite'})!=='granted'){M.need=h;return}
  let dir=null;try{dir=await h.getDirectoryHandle('smsm_추억')}catch(e){M.err='아직 추억 기록이 없어요. (추억 모드를 넣고 게임을 저장하면 생겨요)';return}
  for await(const[n,fh]of dir.entries()){const m=/^(\d+)\.json$/.exec(n);if(!m||fh.kind!='file')continue;
   try{const d=JSON.parse(await(await fh.getFile()).text());M.files.push({slot:m[1],fh,d})}catch(e){}}
  M.files.sort((a,b)=>String(b.d.saved||'').localeCompare(String(a.d.saved||'')))
 }catch(e){M.err='추억 기록을 못 읽었어요 ('+e.message+')'}finally{M.loaded=true;M.busy=false}};
M.reset=()=>{M.loaded=false;M.files=[];M.ed=null};
function filesOf(s){const k=String(s.s4_id||'');return k?M.files.filter(f=>f.d.sims&&f.d.sims[k]):[]}
function cur(s){const fs=filesOf(s);if(!fs.length)return null;const p=M.pick[s.id];return fs.find(f=>f.slot==p)||fs[0]}
const wk=m=>{const w=m.when||{};return[w.day||0,w.hm||'',m.tick||0,m.t||0]};
function cmp(a,b){const x=wk(a),y=wk(b);for(let i=0;i<4;i++){if(x[i]<y[i])return-1;if(x[i]>y[i])return 1}return 0}
function dateH(w){w=w||{};const a=w.season?`${w.year?w.year+'년차 ':''}${w.season} ${w.sday||'?'}일`:'',b=w.age?`${w.age} ${w.aday||'?'}일째`:'',c=w.day?`게임 ${w.day}일째`:'';
 return`<b>${esc(a||c||'날짜 없음')}</b><span>${esc([a?c:'',b].filter(Boolean).join(' · '))}${w.hm?' '+esc(w.hm):''}</span>`}
function form(m){const w=m.when||{},o=(v,arr,emp)=>`<option value="">${emp}</option>`+arr.map(x=>`<option${x==v?' selected':''}>${x}</option>`).join('');
 return`<div class=mmf data-id="${esc(m.id||'')}">
 <div class=mmr><span class=mmk>추억</span><input id=mmt class=fx value="${esc(m.text||'')}" placeholder="예: 처음 바다를 봄"></div>
 <div class=mmr><span class=mmk>상대</span><input id=mmo class=fx value="${esc(m.oname||'')}" placeholder="(없으면 비우기)"></div>
 <div class=mmr><span class=mmk>세기</span>${[3,2,1].map(p=>`<button class="mmp${(m.p||2)==p?' on':''}" data-a=mmpw data-id=${p}>${PW[p]}</button>`).join('')}<span class=mut>약 = 기록만(알림 없음)</span></div>
 <div class=mmr><span class=mmk>날짜</span><input id=mmy type=number min=1 value="${esc(w.year||'')}" class=n3>년차<select id=mms>${o(w.season,SEA,'계절')}</select><input id=mmsd type=number min=1 value="${esc(w.sday||'')}" class=n3>일<span class=sp></span>게임<input id=mmd type=number min=1 value="${esc(w.day||'')}" class=n4>일째</div>
 <div class=mmr><span class=mmk>나이</span><select id=mma>${o(w.age,AGE,'연령')}</select><input id=mmad type=number min=1 value="${esc(w.aday||'')}" class=n3>일째<span class=sp></span>시각<input id=mmh value="${esc(w.hm||'')}" placeholder="13:30" class=n4></div>
 <div class=mmb>${m.id?`<button class="lk rmx" data-a=mmdel data-id="${esc(m.id)}">삭제</button>`:''}<span style="flex:1"></span><button data-a=mmx>취소</button><button class=pri data-a=mmok>저장</button></div></div>`}
M.sec=function(s){const sh=(t,b)=>`<div class=sh><h3>${t}</h3>${b||''}</div>`;
 if(!M.loaded){if(!M.busy)M.init().then(redraw);return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">읽는 중…</p></div>`}
 const btn=`<button class="lk mmwk" data-a=mmweak title="세기 '약'(알림 없이 기록만 한 추억)">${M.hideWeak?'약한 추억 보이기':'약한 추억 숨기기'}</button><button class=lk data-a=mmre title="파일 다시 읽기">↻</button>`;
 if(M.need)return`<div class=sec id=memsec>${sh('추억',btn)}<p class=emp0><button data-a=mmperm>게임 폴더 허용</button> <span class=mut>추억 기록을 읽고 고치려면 한 번 허용해 주세요</span></p></div>`;
 if(M.err)return`<div class=sec id=memsec>${sh('추억',btn)}<p class="mut emp0">${esc(M.err)}</p></div>`;
 if(!s.s4_id)return`<div class=sec id=memsec>${sh('추억',btn)}<p class="mut emp0">게임 심과 이어지지 않은 심이에요. 「가져오기」로 세이브에서 불러오면 이어져요.</p></div>`;
 const f=cur(s),fs=filesOf(s);
 const add=f?`<button data-a=mmadd data-id=${s.id}>ADD</button>`:'';
 if(!f)return`<div class=sec id=memsec>${sh('추억',btn)}<p class="mut emp0">(비었음) <span title="추억 모드가 이 심의 일을 기록하고 게임을 저장하면 생겨요">— 아직 기록 없음</span></p></div>`;
 const r=f.d.sims[String(s.s4_id)],ms=(r.mem||[]).slice().sort(cmp);
 const chips=fs.length>1?`<div class=mmsl>${fs.map(x=>`<button class="lk${x===f?' on':''}" data-a=mmslot data-id="${s.id}|${x.slot}" title="저장: ${esc(x.d.saved||'')}">세이브 ${x.slot}${x===fs[0]?' (최근)':''}</button>`).join('')}</div>`:'';
 const rows=ms.filter(m=>!(M.hideWeak&&m.p==1&&M.ed!=m.id)).map(m=>M.ed==m.id?form(m):
  `<div class="mmi p${m.p||2}${m.src=='smsm'?' my':''}" data-a=mmed data-id="${esc(m.id)}"><div class=mmdt>${dateH(m.when)}</div><div class=mmtx><span class=mmdot title="${PW[m.p]||''}"></span>${esc(m.text)}${m.oname?` <span class=mmon>— ${esc(m.oname)}</span>`:''}${m.src=='smsm'?' <span class=tg title="smsm에서 더함">직접</span>':m.edited?' <span class=tg title="smsm에서 고침">고침</span>':''}</div></div>`).join('');
 const hid=M.hideWeak?ms.filter(m=>m.p==1).length:0;
 return`<div class=sec id=memsec>${sh('추억 <span class=mut style="font-weight:400;font-size:12px">'+ms.length+'개</span>',btn+add)}${chips}
 ${M.ed=='new'&&M.sid==s.id?form({p:2,when:Object.assign({},(ms[ms.length-1]||{}).when||{})}):''}
 <div class=mml>${rows||'<p class="mut emp0">(비었음)</p>'}</div>${hid?`<p class="mut emp0" style="font-size:12px">'약' 추억 ${hid}개 숨김</p>`:''}
 <p class="mut mmft">게임을 저장할 때 추억 모드가 새 추억만 덧붙여요. 여기서 고친 것은 그대로 남아요.</p></div>`};
function readForm(){const v=id=>{const e=document.getElementById(id);return e?e.value.trim():''},n=id=>{const x=parseInt(v(id),10);return x>0?x:undefined};
 const w={};const y=n('mmy'),se=v('mms'),sd=n('mmsd'),d=n('mmd'),ag=v('mma'),ad=n('mmad'),hm=v('mmh');
 if(y)w.year=y;if(se)w.season=se;if(sd)w.sday=sd;if(d)w.day=d;if(ag)w.age=ag;if(ad)w.aday=ad;if(hm){const m=/^(\d{1,2}):?(\d{2})$/.exec(hm);if(m)w.hm=String(+m[1]).padStart(2,'0')+':'+m[2]}
 const p=+(document.querySelector('.mmp.on')||{dataset:{id:2}}).dataset.id||2;
 return{text:v('mmt'),oname:v('mmo'),p,when:w}}
async function write(f,fn){const d=JSON.parse(await(await f.fh.getFile()).text());fn(d);d.app_saved=new Date().toISOString();
 const w=await f.fh.createWritable();await w.write(JSON.stringify(d,null,1));await w.close();f.d=d}
M.onClick=async function(a,t){const id=t.dataset.id,s=S.sim&&byId('sim',S.sim);
 switch(a){
 case'mmre':M.reset();M.ed=null;await M.init(true);return redraw();
 case'mmweak':M.hideWeak=!M.hideWeak;try{localStorage.setItem('smsm:memweak',M.hideWeak?'1':'')}catch(e){}return redraw();
 case'mmperm':try{if(M.need&&await M.need.requestPermission({mode:'readwrite'})==='granted'){M.reset();await M.init(true)}}catch(e){}return redraw();
 case'mmslot':{const[sid,slot]=id.split('|');M.pick[sid]=slot;M.ed=null;return redraw()}
 case'mmadd':M.ed='new';M.sid=id;redraw();{const e=document.getElementById('mmt');if(e)e.focus()}return;
 case'mmed':if(M.ed&&M.ed!=id&&!confirm('고치던 추억을 버리고 다른 추억을 열까요?'))return;M.ed=id;M.sid=s&&s.id;redraw();{const e=document.getElementById('mmt');if(e)e.focus()}return;
 case'mmx':M.ed=null;return redraw();
 case'mmpw':t.parentNode.querySelectorAll('.mmp').forEach(b=>b.classList.toggle('on',b===t));return;
 case'mmok':case'mmdel':{if(!s)return;const f=cur(s),k=String(s.s4_id);if(!f)return;const x=readForm();
  if(a=='mmok'&&!x.text){alert('추억 내용을 적어 주세요.');return}
  if(a=='mmdel'&&!confirm('이 추억을 지울까요?\n게임에서 같은 일이 다시 일어나도 이 추억은 다시 생기지 않아요.'))return;
  const eid=M.ed;
  try{await write(f,d=>{d.sims=d.sims||{};const r=d.sims[k]||(d.sims[k]={name:nm(s),mem:[]});r.mem=r.mem||[];
   if(a=='mmdel'){const m=r.mem.find(q=>q.id==id);r.mem=r.mem.filter(q=>q.id!=id);if(m&&m.key){r.gone=r.gone||[];if(!r.gone.includes(m.key))r.gone.push(m.key)}return}
   if(eid=='new'){r.mem.push({id:'s'+Math.random().toString(36).slice(2,12),kind:'custom',src:'smsm',text:x.text,p:x.p,when:x.when,...(x.oname?{oname:x.oname}:{}),t:Math.round(Date.now()/1000)});return}
   const m=r.mem.find(q=>q.id==eid);if(!m)throw new Error('그 추억을 파일에서 못 찾았어요 (게임에서 방금 바뀌었을 수 있어요 — ↻)');
   m.text=x.text;m.p=x.p;m.when=x.when;if(x.oname){if(x.oname!=m.oname){m.oname=x.oname}}else{delete m.oname;delete m.other}m.edited=true})}
  catch(e){alert('저장 못 했어요: '+e.message);return}
  M.ed=null;return redraw()}
 }};
addEventListener('focus',()=>{if(M.loaded&&!M.ed&&!M.busy&&S.tab=='sim'&&S.sim){const o=JSON.stringify(M.files.map(f=>f.d.saved+'|'+(f.d.app_saved||'')));M.reset();M.init(true).then(()=>{if(JSON.stringify(M.files.map(f=>f.d.saved+'|'+(f.d.app_saved||'')))!==o)redraw()})}});
})();
