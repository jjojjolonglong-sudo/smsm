/* smsm — 심즈4 세이브(.save) 읽기: 가구·심(이름·성별·연령·나이 진행·부모·배우자)
   .save = DBPF 묶음, 그 안의 SaveGameData(타입 0x0000000D, 보통 RefPack 압축) = protobuf
   알아낸 칸(2026-11-29·12-06, 사용자 세이브로 확인):
     최상위 2=세이브 정보(9 이름) · 5=가구(2 번호[fixed64] · 3 이름 · 14 NPC 가구면 1) · 6=심 · 8 안 1 = 게임 시각(ms, 하루 86,400,000)
     심: 1 번호[fixed64] · 4 가구 번호[fixed64] · 5 이름 · 6 성 · 7 성별(4096 남·8192 여) · 8 연령(1 아기·128 영아·2 유아·4 어린이·8 청소년·16 청년·32 중년·64 노년)
         13 그 연령에서 지난 날(float) · 15 배우자[fixed64] · 30→14→1 가계(1: 0 어머니·1 아버지, 2: 번호) · 60 종(1 사람)
   서버에 올리지 않고 이 PC에서만 읽음 */
(function(G){
'use strict';
const T_SGD=0xD;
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
const AGE={1:0,128:1,2:2,4:3,8:4,16:5,32:6,64:7};   /* smsm 연령대 순서(아기·영아·유아·어린이·청소년·청년·중년·노년) */
async function parse(file){const b=await sgd(file),R=rd(b),top=pb(b,0,b.length);
  const slot=top.find(x=>x.f==2&&x.w==2),sl=slot?pb(b,slot.s,slot.e):[],name=R.str(sl,9)||R.str(sl,21)||file.name;
  let ms=0;const g8=sl.find(x=>x.f==8&&x.w==2);if(g8){const L=pb(b,g8.s,g8.e);ms=R.int(L,1)||0}
  const today=Math.floor(ms/86400000)+1;   /* 게임 몇째 날 */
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
    sims.push(s);const h=hh.get(s.hh);if(h)h.sims.push(s)}
  const list=[...hh.values()].filter(h=>h.sims.length);const none=sims.filter(s=>!hh.has(s.hh));
  if(none.length)list.push({id:'0',name:'가구 없는 심 (가계도에만 남은 심 등)',npc:true,sims:none});
  list.sort((a,b)=>(a.npc-b.npc)||a.name.localeCompare(b.name,'ko'));
  return{name,today,households:list,sims}}
G.S4SAVE={parse};
})(window);
