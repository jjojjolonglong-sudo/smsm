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
function mvis(m){const ic=icOf(m),q=m.other&&simByS4(m.other),icon=ic?`<img data-mic="${ic}" alt="">`:'';
 if(q){return`<span class="mmv av" data-a=sim data-id="${q.id}" title="${esc(nm(q))}"><b>${esc((nm(q)||'?').slice(-2))}</b>${TH(q)}${ic?`<img class=mmbd data-mic="${ic}" alt="">`:''}</span>`}
 return`<span class=mmv>${icon||'<i class=mmdot0></i>'}${ic&&m.ic2?`<img class=mmbd data-mic="${m.ic2}" alt="">`:''}</span>`}
const M=window.MEM={loaded:false,busy:false,err:'',need:null,files:[],cur:null,ed:null,edit:false,hideWeak:false};
try{M.hideWeak=localStorage.getItem('smsm:memweak')=='1'}catch(e){}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function redraw(){const s=S.sim&&byId('sim',S.sim);if(s&&WIDE()&&document.querySelector('.split .sl')&&pdSet(simView(s))){icoFill();return}render();icoFill()}
M.after=()=>icoFill();M._ico=ICO;
M.init=async function(force){if(M.busy||(M.loaded&&!force))return;M.busy=true;M.err='';M.need=null;
 try{if(force)ICO.tried=false,ICO.map={};await icoInit();const RT=await playRoot(),h=RT.h;M.files=[];M.cur=null;
  if(RT.miss){M.err=RT.miss;return}
  if(!h){M.err='게임 폴더(The Sims 4)를 아직 못 찾았어요. 플레이 탭에서 Electronic Arts 폴더를 연결하면 보여요.';return}
  if(await h.queryPermission({mode:'readwrite'})!=='granted'){M.need=h;return}
  let dir=null;try{dir=await h.getDirectoryHandle('smsm_추억')}catch(e){M.err='아직 추억 기록이 없어요. (추억 모드를 넣고 게임을 저장하면 생겨요)';return}
  for await(const[n,fh]of dir.entries()){if(fh.kind!='file')continue;
   if(n=='지금.json'){try{M.cur=String(JSON.parse(await(await fh.getFile()).text()).slot)}catch(e){}continue}
   const m=/^(\d+)\.json$/.exec(n);if(!m)continue;
   try{const d=JSON.parse(await(await fh.getFile()).text());M.files.push({slot:m[1],fh,d})}catch(e){}}
  M.files.sort((a,b)=>String(b.d.saved||'').localeCompare(String(a.d.saved||'')))
 }catch(e){M.err='추억 기록을 못 읽었어요 ('+e.message+')'}finally{M.loaded=true;M.busy=false}};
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
 if(!M.loaded){if(!M.busy)M.init().then(redraw);return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">읽는 중…</p></div>`}
 const f=curFile(),r=f&&s.s4_id&&f.d.sims&&f.d.sims[String(s.s4_id)];
 const wkb=`<button class="lk mmwk" data-a=mmweak title="세기 '약'(알림 없이 기록만 한 추억)">${M.hideWeak?'약한 추억 보이기':'약한 추억 숨기기'}</button>`;
 const btn=(f&&s.s4_id?wkb:'')+(f&&s.s4_id?(M.edit?`<button data-a=mmadd data-id=${s.id}>ADD</button><button data-a=mmedit>완료</button>`:`<button data-a=mmedit>EDIT</button>`):'');
 const tag=f?` <span class=mut style="font-weight:400;font-size:12px" title="게임에 지금 들어 있는 세이브">· 세이브 ${esc(f.slot)}</span>`:'';
 if(M.need)return`<div class=sec id=memsec>${sh('추억')}<p class=emp0><button data-a=mmperm>게임 폴더 허용</button> <span class=mut>추억 기록을 읽고 고치려면 한 번 허용해 주세요</span></p></div>`;
 if(M.err)return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">${esc(M.err)}</p></div>`;
 if(!s.s4_id)return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">게임 심과 이어지지 않은 심이에요. 「가져오기」로 세이브에서 불러오면 이어져요.</p></div>`;
 if(!f)return`<div class=sec id=memsec>${sh('추억')}<p class="mut emp0">(비었음)</p></div>`;
 const rr=r||{mem:[]},ms=(rr.mem||[]).slice().sort(cmp);
 const row=m=>M.edit&&M.ed==m.id?form(m,f.d,rr):
  `<div class="mmi p${m.p||2}${M.edit?' ed':''}"${M.edit?` data-a=mmed data-id="${esc(m.id)}"`:''}>${mvis(m)}<div class=mmdt>${dateH(m.when)}</div><div class=mmtx><span class=mmdot title="${PW[m.p]||''}"></span>${esc(m.text)}${m.oname&&!m.named&&!(m.text||'').includes(m.oname)?` <span class=mmon>— ${esc(m.oname)}</span>`:''}${m.src=='smsm'?' <span class=tg title="smsm에서 더함">직접</span>':m.edited?' <span class=tg title="smsm에서 고침">고침</span>':''}</div></div>`;
 const vis=ms.filter(m=>!(M.hideWeak&&m.p==1&&M.ed!=m.id));
 const hid=ms.length-vis.length;
 return`<div class="sec${M.edit?' mmedit':''}" id=memsec>${sh('추억 <span class=mut style="font-weight:400;font-size:12px">'+ms.length+'개</span>'+tag,btn)}
 ${M.edit&&M.ed=='new'?form({p:2,when:{}},f.d,rr):''}
 <div class=mml>${vis.map(row).join('')||'<p class="mut emp0">(비었음)</p>'}</div>${hid?`<p class="mut emp0" style="font-size:12px">'약' 추억 ${hid}개 숨김</p>`:''}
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
addEventListener('focus',()=>{if(M.loaded&&!M.ed&&!M.busy&&S.tab=='sim'&&S.sim){const sig=()=>M.cur+'|'+M.files.map(f=>f.slot+':'+f.d.saved+'|'+(f.d.app_saved||'')).join(',');const o=sig();M.reset();M.init(true).then(()=>{if(sig()!==o)redraw()})}});
})();
