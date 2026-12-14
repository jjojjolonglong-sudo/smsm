/* smsm — 심즈4 세이브(.save) 읽기: 가구·심(이름·성별·연령·나이 진행·부모·배우자)
   .save = DBPF 묶음, 그 안의 SaveGameData(타입 0x0000000D, 보통 RefPack 압축) = protobuf
   알아낸 칸(2026-11-29·12-06, 사용자 세이브로 확인):
     최상위 2=세이브 정보(9 이름) · 5=가구(2 번호[fixed64] · 3 이름 · 14 NPC 가구면 1) · 6=심 · 8 안 1 = 게임 시각(ms, 하루 86,400,000)
     심: 1 번호[fixed64] · 4 가구 번호[fixed64] · 5 이름 · 6 성 · 7 성별(4096 남·8192 여) · 30→10→1 특성 번호 묶음(성별 옵션 — 아래 repro 설명) · 8 연령(1 아기·128 영아·2 유아·4 어린이·8 청소년·16 청년·32 중년·64 노년)
         13 그 연령에서 지난 날(float) · 15 배우자[fixed64] · 34 지금 야망 · 30→6→1 달성한 야망 단계 · 30→14→1 가계(1: 0 어머니·1 아버지, 2: 번호) · 60 종(1 사람)
   서버에 올리지 않고 이 PC에서만 읽음 */
(function(G){
'use strict';
const T_SGD=0xD;
/* 성별·연애 옵션 특성 쌍 [켬, 끔] — 번호는 게임 파일(SimulationPreload) 특성 이름으로 확인(12-07):
   trait_GenderOptions_Lactate_Can/CanNot · Toilet_Standing/Sitting · AttractedTo_Male/NotMale · AttractedTo_Female/NotFemale · Sexuality_Exploring/NotExploring
   trait_SexualOrientation_WooHooInterests_Male/NotMale · _Female/NotFemale · trait_RelExpectations_EmotionalExclusivity·PhysicalExclusivity·WoohooExclusivity_Yes/No(질투함) · OpenToChange_Yes/No(경계선 알아가는 중) */
const OPT={lact:[274985,275052],stand:[136876,137718],attrM:[276493,276495],attrF:[276492,276494],explore:[276496,276497],wooM:[291674,292093],wooF:[291675,292092],jEmo:[361821,361822],jPhy:[361819,361820],jWoo:[373825,373826],bound:[361823,361824],frame:[136877,136878],cloth:[136879,136880]};  /* frame·cloth: 켬 = 남 */
/* WickedWhims(12-14, 사용자 세이브 비교로 확인): 성기 = 특성(GENDER_OPTIONS) 하나 — HasPenis 3851100925·HasVagina 4027040388·HasBothGenitals 2320647173,
   성 역할 인식 = 상태 수치 GenderRecognition_State(기본 0·남성 1·여성 2, 없으면 0), 위치 = RoleRecognition_State(위 0·유동 1·아래 2, 없으면 1) — 심 30→2(수치 목록 {1 번호, 2 값 float, 3 0}) */
const WWG={p:3851100925,v:4027040388,b:2320647173},WWS={gr:[13235810854964288631n,0],rr:[15509034359838414144n,1],any:[16798747482129243999n,0]};   /* any = GenderRecognition_AllowAny(성 역할 '아무거나', 0/1) — 화면에선 gr 3으로 합침 */
function optRead(tr){const o={};for(const k in OPT){const[y,n]=OPT[k];o[k]=tr.has(y)?true:tr.has(n)?false:null}return o}
function refpack(b){const big=b[0]&0x80,n=big?4:3;let size=0;for(let i=0;i<n;i++)size=size*256+b[2+i];
  const o=new Uint8Array(size);let p=2+n,q=0;
  while(p<b.length){const c0=b[p];let pl,cl=0,off=0;
    if(c0<0x80){const c1=b[p+1];p+=2;pl=c0&3;cl=((c0>>2)&7)+3;off=((c0&0x60)<<3)+c1+1}
    else if(c0<0xc0){const c1=b[p+1],c2=b[p+2];p+=3;pl=c1>>6;cl=(c0&0x3f)+4;off=((c1&0x3f)<<8)+c2+1}
    else if(c0<0xe0){const c1=b[p+1],c2=b[p+2],c3=b[p+3];p+=4;pl=c0&3;cl=((c0&0x0c)<<6)+c3+5;off=((c0&0x10)<<12)+(c1<<8)+c2+1}
    else if(c0<0xfc){p+=1;pl=((c0&0x1f)<<2)+4}
    else{p+=1;pl=c0&3;for(let i=0;i<pl;i++)o[q++]=b[p++];break}
    for(let i=0;i<pl;i++)o[q++]=b[p++];
    for(let i=0;i<cl;i++){o[q]=o[q-off];q++}}
  return o}
async function unz(raw,cp){if(cp===0x5a42)return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());if(cp===0xffff)return refpack(raw);return raw}
/* DBPF 색인에서 SaveGameData 찾기 */
async function sgd(file){const head=new Uint8Array(await file.slice(0,96).arrayBuffer()),hv=new DataView(head.buffer);
  if(String.fromCharCode(...head.subarray(0,4))!=='DBPF')throw new Error('세이브 파일이 아니에요');
  const cnt=hv.getUint32(36,true);let io=hv.getUint32(64,true)||hv.getUint32(40,true),isz=hv.getUint32(44,true);
  const ib=new Uint8Array(await file.slice(io,io+Math.max(isz,4+cnt*32+32)).arrayBuffer()),v=new DataView(ib.buffer);
  const fl=v.getUint32(0,true);let p=4;const c={};for(let i=0;i<8;i++)if(fl>>i&1){c[i]=v.getUint32(p,true);p+=4}
  for(let k=0;k<cnt;k++){const f=[];for(let i=0;i<8;i++){if(i in c)f.push(c[i]);else{f.push(v.getUint32(p,true));p+=4}}
    const[t,,, ,off,fs,,cu]=f;if(t===T_SGD){const raw=new Uint8Array(await file.slice(off,off+(fs&0x7fffffff)).arrayBuffer());return unz(raw,cu&0xffff)}}
  throw new Error('세이브 안에서 게임 데이터를 못 찾았어요')}
/* protobuf: [{f,w,s,e,v}] — 숫자는 BigInt */
function pb(b,s,e){const o=[];let p=s;const vi=()=>{let r=0n,sh=0n;for(;;){const x=b[p++];r|=BigInt(x&127)<<sh;sh+=7n;if(x<128)return r}};
  while(p<e){const k=Number(vi()),f=k>>3,w=k&7;
    if(w==0)o.push({f,w,v:vi()});else if(w==1){o.push({f,w,s:p});p+=8}else if(w==5){o.push({f,w,s:p});p+=4}
    else if(w==2){const n=Number(vi());o.push({f,w,s:p,e:p+n});p+=n}else throw new Error('pb')}
  return o}
const td=new TextDecoder();
function rd(b){const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);return{
  str:(L,f)=>{const x=L.find(z=>z.f==f&&z.w==2);return x?td.decode(b.subarray(x.s,x.e)):''},
  int:(L,f)=>{const x=L.find(z=>z.f==f&&z.w==0);return x?Number(x.v):null},
  at64:s=>dv.getBigUint64(s,true),
  u64:(L,f)=>{const x=L.find(z=>z.f==f&&z.w==1);return x?dv.getBigUint64(x.s,true):null},
  flt:(L,f)=>{const x=L.find(z=>z.f==f&&z.w==5);return x?dv.getFloat32(x.s,true):null}}}
const DAYT=2160000;   /* 게임 시간 1일(심 1초 = 25) */
const AGE={1:0,128:1,2:2,4:3,8:4,16:5,32:6,64:7};   /* smsm 연령대 순서(아기·영아·유아·어린이·청소년·청년·중년·노년) */
async function parse(file){const b=await sgd(file),R=rd(b),top=pb(b,0,b.length);
  const slot=top.find(x=>x.f==2&&x.w==2),sl=slot?pb(b,slot.s,slot.e):[],name=R.str(sl,9)||R.str(sl,21)||file.name;
  let ms=0;const g8=sl.find(x=>x.f==8&&x.w==2);if(g8){const L=pb(b,g8.s,g8.e);ms=R.int(L,1)||0}
  const today=Math.floor(ms/DAYT)+1;   /* 게임 몇째 날 — 게임 시간 단위는 1일 = 2,160,000 (12-15 바로잡음, 전엔 ms로 잘못 봄) */
  const hh=new Map();
  for(const x of top){if(x.f!=5||x.w!=2)continue;const L=pb(b,x.s,x.e),id=R.u64(L,2);if(id==null)continue;
    hh.set(id.toString(),{id:id.toString(),name:R.str(L,3),npc:R.int(L,14)===1,sims:[]})}
  const sims=[];
  for(const x of top){if(x.f!=6||x.w!=2)continue;const L=pb(b,x.s,x.e);const sp=R.int(L,60);if(sp!=null&&sp!==1)continue;
    const id=R.u64(L,1);if(id==null)continue;const a=R.int(L,8),s={id:id.toString(),hh:(R.u64(L,4)||0n).toString(),first:R.str(L,5),last:R.str(L,6),
      male:R.int(L,7)===4096,stage:AGE[a]??null,prog:R.flt(L,13)||0,spouse:null,mother:null,father:null};
    const so=R.u64(L,15);if(so&&so!==0n)s.spouse=so.toString();
    const ge=L.find(z=>z.f==30&&z.w==2);if(ge){for(const g of pb(b,ge.s,ge.e)){if(g.f!=14||g.w!=2)continue;for(const y of pb(b,g.s,g.e)){if(y.f!=1||y.w!=2)continue;const M=pb(b,y.s,y.e),rel=R.int(M,1),who=M.find(z=>z.f==2&&(z.w==0||z.w==1));
      if(!who)continue;const wv=who.w==0?who.v:R.at64(who.s);if(!wv)continue;if(rel===0)s.mother=wv.toString();else if(rel===1)s.father=wv.toString()}}}
    /* 성별 옵션 특성(30→10→1 숫자 묶음) — 번호는 게임 파일(SimulationPreload) 특성 이름 해시로 확인(12-06):
       136874 임신시킬 수 있음 · 137717 임신시킬 수 없음 · 136875 임신할 수 있음 · 137716 임신할 수 없음 · 136877/136878 체형 남/여 · 136876/137718 서서/앉아서 · 136879/136880 남/여 옷
       repro: 'preg' 임신할 수 있음 · 'impreg' 임신시킬 수 있음 · 'none' 둘 다 못함 · 'both'(모드로만) · null 모름(특성 목록이 없는 심) */
    s.repro=null;s.frame=null;s.tl=false;const at=L.find(z=>z.f==30&&z.w==2);
    if(at){const t10=pb(b,at.s,at.e).find(z=>z.f==10&&z.w==2);if(t10){const t1=pb(b,t10.s,t10.e).find(z=>z.f==1&&z.w==2);
      if(t1){s.tl=true;const tr=new Set(),trs=[];let p=t1.s;while(p<t1.e){let r=0,sh=0,R=0n,q=p;for(;;){const x=b[p++];r+=(x&127)*2**sh;sh+=7;if(x<128)break}if(r>2**53){let k=0n;for(let i=q;i<p;i++)R|=BigInt(b[i]&127)<<(7n*k++);trs.push(R.toString())}else trs.push(String(r));tr.add(r)}
        const P=tr.has(136875)?true:tr.has(137716)?false:null,I=tr.has(136874)?true:tr.has(137717)?false:null;
        if(P!==null||I!==null)s.repro=P&&I?'both':P?'preg':I?'impreg':'none';
        s.frame=tr.has(136878)?'f':tr.has(136877)?'m':null;s.opt=optRead(tr);s.trs=trs}}   /* trs = 글자 번호(CC 특성은 64비트라 BigInt로) */
      /* 30→6→1 = 달성한 야망 단계(목표) 번호 묶음 — 트랙의 단계가 모두 있으면 그 야망 달성(12-09, 갤러리 원본으로 확인) */
      const a6=pb(b,at.s,at.e).find(z=>z.f==6&&z.w==2);if(a6){const m1=pb(b,a6.s,a6.e).find(z=>z.f==1&&z.w==2);if(m1){const ms=[];let p=m1.s;while(p<m1.e){let r=0,sh=0;for(;;){const x=b[p++];r+=(x&127)*2**sh;sh+=7;if(x<128)break}ms.push(r)}s.ms=ms}}}
    if(s.tl){const tr=new Set((s.trs||[]).map(Number));s.ww={gen:tr.has(WWG.p)?'p':tr.has(WWG.v)?'v':tr.has(WWG.b)?'b':null,gr:WWS.gr[1],rr:WWS.rr[1]};
      const c2=pb(b,at.s,at.e).filter(z=>z.f==2&&z.w==2);for(const c of c2)for(const e of pb(b,c.s,c.e)){if(e.f!=1||e.w!=2)continue;const M=pb(b,e.s,e.e),i=M.find(z=>z.f==1&&z.w==0);if(!i)continue;
        for(const k in WWS)if(i.v===WWS[k][0]){const v=R.flt(M,2);if(v!=null)s.ww[k]=Math.round(v)}}
      if(s.ww.any===1)s.ww.gr=3;delete s.ww.any}
    {const p47=L.find(z=>z.f==47&&z.w==2);if(p47){const t=R.int(pb(b,p47.s,p47.e),16);if(t!=null)s.alive=t/DAYT}}   /* 47.16 = 게임이 센 살아온 시간(CAS에서 만든 심은 만들 때까지를 게임 기본 수명으로 채워 둠) */
    s.born=R.int(L,57)===1;   /* 57 = 1이면 게임 안에서 태어난 심(임신·출산), 0/없음이면 CAS 등에서 만든 심 (12-15, 사용자 세이브로 확인) */
    s.asp=R.int(L,34);   /* 지금 야망(트랙 번호). 10번은 목소리라 헷갈리지 말 것 */
    s.preg=s.repro?(s.repro=='preg'||s.repro=='both'):null;
    sims.push(s);const h=hh.get(s.hh);if(h)h.sims.push(s)}
  const list=[...hh.values()].filter(h=>h.sims.length);const none=sims.filter(s=>!hh.has(s.hh));
  if(none.length)list.push({id:'0',name:'가구 없는 심 (가계도에만 남은 심 등)',npc:true,sims:none});
  list.sort((a,b)=>(a.npc-b.npc)||a.name.localeCompare(b.name,'ko'));
  /* 관계(2→8→13): 1 심 A · 2 심 B · 3 둘이 같이 쓰는 것{1 관계 표시 번호 묶음, 3 트랙{1 번호(16650 우정·16651 로맨스), 2 값}} · 4 A 쪽 표시(A가 주어) · 5 B 쪽 표시 */
  const rels=[],ids=new Set(sims.map(s=>s.id)),pk=(x)=>{const o=[];let p=x.s;while(p<x.e){let v=0,sh=0,c;do{c=b[p++];v+=(c&127)*2**sh;sh+=7}while(c>127);o.push(v)}return o},
   bitsOf=L=>{const x=L&&L.find(z=>z.f==1&&z.w==2);return x?pk(x):[]};
  const r13=g8&&pb(b,g8.s,g8.e).find(x=>x.f==13&&x.w==2);
  if(r13)for(const x of pb(b,r13.s,r13.e)){if(x.f!=1||x.w!=2)continue;let L;try{L=pb(b,x.s,x.e)}catch(e){continue}const vv=f=>{const z=L.find(q=>q.f==f);return z?(z.w==0?z.v:z.w==1?R.at64(z.s):null):null},A=vv(1),B=vv(2);if(A==null||B==null)continue;
    const a=A.toString(),c=B.toString();if(!ids.has(a)||!ids.has(c))continue;
    const sub=f=>{const y=L.find(z=>z.f==f&&z.w==2);try{return y?pb(b,y.s,y.e):null}catch(e){return null}},S3=sub(3);let fr=0,ro=0;
    if(S3)for(const t of S3){if(t.f!=3||t.w!=2)continue;const T=pb(b,t.s,t.e),id=R.int(T,1),v=R.flt(T,2)||0;if(id===16650)fr=v;else if(id===16651)ro=v}
    rels.push({a,b:c,fr:Math.round(fr),ro:Math.round(ro),bb:bitsOf(S3),da:bitsOf(sub(4)),db:bitsOf(sub(5))})}
  return{name,today,households:list,sims,rels}}
/* ===== 게임에 쓰기: 이름·나이 진행(그 연령에서 지난 날)만 고침 =====
   SaveGameData 안에서 바꾸는 곳: 심(6)의 5 이름·6 성·13 나이 진행, 이름 모음(2→8→62→1→1, 1 번호·2 이름·3 성)
   나머지 바이트는 그대로 두고, 고친 곳을 감싼 칸의 길이만 다시 셈. 다른 자료(사진 등)는 그대로 복사 */
const te=new TextEncoder();
function venc(n){n=BigInt(n);const o=[];do{let x=Number(n&127n);n>>=7n;if(n>0n)x|=128;o.push(x)}while(n>0n);return Uint8Array.from(o)}
function cat(a){let n=0;for(const x of a)n+=x.length;const o=new Uint8Array(n);let p=0;for(const x of a){o.set(x,p);p+=x.length}return o}
/* 칸 목록(바이트 위치 포함) */
function scan(b,s,e){const o=[];let p=s;const vi=()=>{let r=0n,sh=0n;for(;;){const x=b[p++];r|=BigInt(x&127)<<sh;sh+=7n;if(x<128)return r}};
  while(p<e){const st=p,k=Number(vi()),f=k>>3,w=k&7,ke=p;let a=p,c;
    if(w==0){const v=vi();o.push({f,w,st,ke,a,c:p,v});continue}
    if(w==1){p+=8}else if(w==5){p+=4}else if(w==2){const n=Number(vi());a=p;p+=n}else throw new Error('세이브 구조를 못 읽었어요');
    o.push({f,w,st,ke,a,c:p})}
  return o}
/* edits: {lo,hi, s,e,b} 바꾸기(내용 a~c를 b로) 또는 {lo,hi,ins:true,b} 그 칸 끝에 덧붙이기(lo~hi = 그 칸 내용 범위) */
function rebuild(b,s,e,ed){const out=[];
  for(const x of scan(b,s,e)){const mine=ed.filter(z=>z.lo>=x.a&&z.hi<=x.c&&!(z.lo==s&&z.hi==e));
    if(!mine.length||(x.w!=2&&x.w!=5)){out.push(b.subarray(x.st,x.c));continue}
    const ex=mine.find(z=>!z.ins&&z.lo==x.a&&z.hi==x.c);
    if(x.w==5){out.push(b.subarray(x.st,x.ke),ex?ex.b:b.subarray(x.a,x.c));continue}
    const nb=ex?ex.b:rebuild(b,x.a,x.c,mine);out.push(b.subarray(x.st,x.ke),venc(nb.length),nb)}
  for(const z of ed)if(z.ins&&z.lo==s&&z.hi==e)out.push(z.b);
  return cat(out)}
const key=(f,w)=>venc((f<<3)|w),strF=(f,t)=>{const u=te.encode(t);return cat([key(f,2),venc(u.length),u])};
const f32=v=>{const a=new Uint8Array(4);new DataView(a.buffer).setFloat32(0,v,true);return a};
/* 한 메시지(범위 a~c) 안의 문자열 칸 f를 t로: 있으면 바꾸고, 없고 t가 있으면 덧붙임 */
function setStr(L,f,t,a,c,ed){const x=L.find(z=>z.f==f&&z.w==2);const u=te.encode(t||'');
  if(x)ed.push({lo:x.a,hi:x.c,b:u});else if(t)ed.push({lo:a,hi:c,ins:true,b:strF(f,t)})}
/* 패키지 전체 읽기(모든 자료의 원래 바이트를 그대로 들고 있음) */
async function readAll(file){const u=new Uint8Array(await file.arrayBuffer()),v=new DataView(u.buffer);
  if(String.fromCharCode(...u.subarray(0,4))!=='DBPF')throw new Error('세이브 파일이 아니에요');
  const cnt=v.getUint32(36,true),io=v.getUint32(64,true)||v.getUint32(40,true);const fl=v.getUint32(io,true);let p=io+4;const c={};
  for(let i=0;i<8;i++)if(fl>>i&1){c[i]=v.getUint32(p,true);p+=4}
  const es=[];for(let k=0;k<cnt;k++){const f=[];for(let i=0;i<8;i++){if(i in c)f.push(c[i]);else{f.push(v.getUint32(p,true));p+=4}}es.push(f)}
  return{u,es}}
/* 게임 자료는 압축하지 않고 넣음(이 세이브에 이미 압축 안 한 자료가 섞여 있어 게임이 확실히 읽는 방식) */
async function pack(u,es,sgdIdx,sgdData){const z=sgdData,parts=[],ne=[];let off=96;
  es.forEach((f,k)=>{let raw,fs,ms,cu;
    if(k===sgdIdx){raw=z;fs=(z.length|0x80000000)>>>0;ms=z.length;cu=(f[7]&0xffff0000)>>>0}
    else{raw=u.subarray(f[4],f[4]+(f[5]&0x7fffffff));fs=f[5];ms=f[6];cu=f[7]}
    parts.push(raw);ne.push([f[0],f[1],f[2],f[3],off,fs,ms,cu]);off+=raw.length});
  const ib=new Uint8Array(4+ne.length*32),iv=new DataView(ib.buffer);let p=4;
  for(const f of ne){for(let i=0;i<8;i++)iv.setUint32(p+i*4,f[i]>>>0,true);p+=32}
  const hd=u.slice(0,96),hv=new DataView(hd.buffer);hv.setUint32(36,ne.length,true);hv.setUint32(40,0,true);hv.setUint32(44,ib.length,true);hv.setUint32(64,off,true);
  return cat([hd,...parts,ib])}
/* changes: [{id, first, last, prog, repro}] — repro: 'preg'/'impreg'/'none' (임신 특성 4개를 바꿔 끼움) — 값이 undefined인 칸은 그대로 */
async function write(file,changes){const{u,es}=await readAll(file);const k=es.findIndex(f=>f[0]===T_SGD);if(k<0)throw new Error('세이브 안에서 게임 데이터를 못 찾았어요');
  const f=es[k],b=await unz(u.subarray(f[4],f[4]+(f[5]&0x7fffffff)),f[7]&0xffff),dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
  const C=new Map(changes.map(c=>[BigInt(c.id),c])),ed=[],done=new Set();
  const top=scan(b,0,b.length);
  for(const x of top){if(x.f!=6||x.w!=2)continue;const L=scan(b,x.a,x.c),idF=L.find(z=>z.f==1&&z.w==1);if(!idF)continue;
    const id=dv.getBigUint64(idF.a,true),c=C.get(id);if(!c)continue;done.add(id);
    if(c.first!==undefined)setStr(L,5,c.first,x.a,x.c,ed);if(c.last!==undefined)setStr(L,6,c.last,x.a,x.c,ed);
    if(c.repro!==undefined||c.opt||c.ww){const at=L.find(z=>z.f==30&&z.w==2),t10=at&&scan(b,at.a,at.c).find(z=>z.f==10&&z.w==2),t1=t10&&scan(b,t10.a,t10.c).find(z=>z.f==1&&z.w==2);
      if(!t1)throw new Error('임신 설정을 쓸 수 없는 심이 있어요(게임에서 한 번도 불러온 적 없는 심)');
      const tr=[];let p=t1.a;while(p<t1.c){let r=0n,sh=0n;for(;;){const x=b[p++];r|=BigInt(x&127)<<sh;sh+=7n;if(x<128)break}tr.push(r)}
      let nt=tr;
      if(c.repro!==undefined){const RT=[136874n,136875n,137716n,137717n],r=c.repro;nt=nt.filter(v=>!RT.includes(v));nt.push((r=='preg'||r=='both')?136875n:137716n,(r=='impreg'||r=='both')?136874n:137717n)}
      if(c.opt)for(const k in c.opt){const P=OPT[k];if(!P||typeof c.opt[k]!=='boolean')continue;const pr=P.map(BigInt);nt=nt.filter(v=>!pr.includes(v));nt.push(c.opt[k]?pr[0]:pr[1])}
      if(c.ww&&c.ww.gen){const G=Object.values(WWG).map(BigInt);nt=nt.filter(v=>!G.includes(v));nt.push(BigInt(WWG[c.ww.gen]))}
      ed.push({lo:t1.a,hi:t1.c,b:cat(nt.map(venc))});
      if(c.ww&&(c.ww.gr!==undefined||c.ww.rr!==undefined)){const AL=scan(b,at.a,at.c),c2=AL.find(z=>z.f==2&&z.w==2),ent=(id,v)=>{const x=cat([key(1,0),venc(id),key(2,5),f32(v),key(3,0),venc(0)]);return cat([key(1,2),venc(x.length),x])};
        const want={};if(c.ww.gr!==undefined){want.gr=c.ww.gr===3?0:c.ww.gr;want.any=c.ww.gr===3?1:0}if(c.ww.rr!==undefined)want.rr=c.ww.rr;
        const keep=[];if(c2)for(const e of scan(b,c2.a,c2.c)){if(e.f==1&&e.w==2){const M=scan(b,e.a,e.c),i=M.find(z=>z.f==1&&z.w==0);let hit=null;if(i)for(const k in want)if(i.v===WWS[k][0])hit=k;if(hit)continue}keep.push(b.subarray(e.st,e.c))}
        for(const k in want)if(want[k]!==WWS[k][1])keep.push(ent(WWS[k][0],want[k]));
        const body=cat(keep);if(c2)ed.push({lo:c2.a,hi:c2.c,b:body});else if(body.length)ed.push({lo:at.a,hi:at.c,ins:true,b:cat([key(2,2),venc(body.length),body])})}}
    if(c.prog!==undefined){const p=L.find(z=>z.f==13&&z.w==5);if(p)ed.push({lo:p.a,hi:p.c,b:f32(c.prog)});else ed.push({lo:x.a,hi:x.c,ins:true,b:cat([key(13,5),f32(c.prog)])})}}
  if(done.size!==C.size)throw new Error('세이브에서 못 찾은 심이 있어요 (세이브가 바뀌었을 수 있어요)');
  /* 이름 모음 */
  const s2=top.find(z=>z.f==2&&z.w==2);
  if(s2){const g8=scan(b,s2.a,s2.c).find(z=>z.f==8&&z.w==2);if(g8)for(const a of scan(b,g8.a,g8.c))if(a.f==62&&a.w==2)for(const l1 of scan(b,a.a,a.c))if(l1.f==1&&l1.w==2)
    for(const e of scan(b,l1.a,l1.c)){if(e.f!=1||e.w!=2)continue;const L=scan(b,e.a,e.c),i=L.find(z=>z.f==1&&z.w==0);const c=i&&C.get(i.v);if(!c)continue;
      if(c.first!==undefined)setStr(L,2,c.first,e.a,e.c,ed);if(c.last!==undefined)setStr(L,3,c.last,e.a,e.c,ed)}}
  const nb=rebuild(b,0,b.length,ed);
  const out=await pack(u,es,k,nb);
  /* 다시 읽어서 확인 */
  const r=await parse(new Blob([out]));const old=await parse(new Blob([u]));
  if(r.sims.length!==old.sims.length)throw new Error('확인 실패: 심 수가 달라졌어요 — 저장하지 않았어요');
  for(const c of changes){const s=r.sims.find(z=>z.id==String(c.id));if(!s)throw new Error('확인 실패 — 저장하지 않았어요');
    if(c.first!==undefined&&s.first!==c.first||c.last!==undefined&&s.last!==c.last||c.prog!==undefined&&Math.abs(s.prog-c.prog)>1e-3||c.repro!==undefined&&s.repro!==c.repro||c.opt&&Object.keys(c.opt).some(k=>!s.opt||s.opt[k]!==c.opt[k])||c.ww&&Object.keys(c.ww).some(k=>!s.ww||s.ww[k]!==c.ww[k]))throw new Error('확인 실패: 값이 안 바뀌었어요 — 저장하지 않았어요')}
  return out}
G.S4SAVE={parse,write,OPT,WWG};
})(window);
