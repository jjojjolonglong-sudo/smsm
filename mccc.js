/* smsm — 플레이별 MCCC 설정 편집 + 게임 설정(Options.ini) — 2026-12-06 sscc에서 옮겨 옴
   - 지금 게임 플레이: 공용 Mods 안 mc_settings.cfg + The Sims 4/Options.ini
   - 쉬는 플레이: smsm_공용/플레이설정/<플레이 id>/mc_settings.cfg·.txt(최신 것) + The Sims 4 - 이름/Options.ini
     (브라우저는 .cfg를 새로 못 만들어서 앱이 고친 건 mc_settings.txt — 전환 파일이 최신 것을 넣어 줌)
   - 설정이 아직 없는 플레이는 지금 게임 플레이의 설정에서 시작
   아래 원래 설명:
   - Mods 안의 mc_settings.cfg(JSON)를 읽어 설정마다 칸을 자동으로 만듦(설정이 늘어도 따라감)
   - 이름·설명은 MCL 표(한국어). 표에 없는 설정은 원래 이름 그대로
   - 저장: 원본은 처음 한 번 sscc_원본/에 보관, 게임을 끈 상태에서
   index.html의 $·E·PF·curP·playRoot·eaIdb를 씀 */
(function(G){
/* ---------- 코드 고르기 칸 ---------- */
const AG=[['B','신생아'],['I','영아'],['TD','유아'],['C','어린이'],['T','청소년'],['YA','청년'],['A','성인'],['E','노년']];
const GD=[['M','남자'],['F','여자']];
const DY=[['SU','일'],['MO','월'],['TU','화'],['WE','수'],['TH','목'],['FR','금'],['SA','토']];
const AUD=[['0','안 보기'],['N','NPC'],['P','플레이한 가구'],['R','친척'],['AF','친구'],['AR','연인'],['AL','모두']];
const OUT=[['E','일상복'],['F','정장'],['P','파티복'],['AT','운동복'],['SL','잠옷'],['SW','수영복']];
const MENU=[['A','항상 보임'],['ASH','Shift 누를 때만'],['N','안 보임']];
const OCC=[['','상관없음'],['HL','노숙 가구만'],['PH','집 있는 가구 먼저'],['HO','집 있는 가구만']];
const m=o=>({m:1,o}),s=o=>({m:0,o});
/* 오컬트 아기 확률 칸 순서(값 -1 = 해당 없음) */
const OCP=['외계인','혼혈 외계인','뱀파이어','인어','마법사','늑대인간','요정'];
const OCT={A:'외계인',FR:'요정',MM:'인어',V:'뱀파이어',WT:'마법사',WW:'늑대인간'};
const STG={Baby:'신생아',Infant:'영아',Toddler:'유아',Child:'어린이',Teen:'청소년',YoungAdult:'청년',Adult:'성인',Elder:'노년'};
const STGO=['Baby','Infant','Toddler','Child','Teen','YoungAdult','Adult','Elder'];

/* ---------- 묶음 ---------- */
const GROUPS=[
 ['age','수명·노화',k=>/^AgeSpan|^AgeStop|^Use_Random_Aging$|^Sims_Are_Immortal$|^Occult_OccultType/.test(k)],
 ['preg','임신·입양',k=>/^Pregnancy_|^Adopt_|^Show_(Birth|Pregnancy|PetPregnancy|NSAdoption|NSPregnancy|NSPetAdoption)/.test(k)],
 ['woohoo','우후·연애',k=>/^Woohoo_/.test(k)],
 ['marr','결혼',k=>/^Marriage_|^Show_Marriage/.test(k)],
 ['rel','관계·동거·이별',k=>/^Relationship_|^Decay_Ratio_(Friendship|Romantic)$|^(Friendship|Romance)_Difficulty|^Show_RelChange|^RelationshipCullingType$/.test(k)],
 ['pop','인구·이사·동네',k=>/^Population_|^Allow_NS_Deaths$|^Neighborhood_|^Show_(Moving|NSPopulation|NSDeath|NSCareer|HouseEmpty|Death|PetDeath)|^Maximum_Household_Size$|^Sim_Death_Only_On_Lot$/.test(k)],
 ['occ','초자연(오컬트)',k=>/^Occult_/.test(k)],
 ['look','외모·CAS',k=>/^Appearance_|^CAS_|^Full_Edit_CAS$/.test(k)],
 ['dress','옷·메이크업 (Dresser)',k=>/^Dresser_/.test(k)],
 ['tuner','자율 행동·게임 조정 (Tuner)',k=>/^Tuner_|^MotiveDecay_|^Put_Away_Books_Fix$|^Teleport_|^Game_Time_Speed$|^Allow_Teen_Parenting$/.test(k)],
 ['clean','정리 (Cleaner)',k=>/^Cleaner_/.test(k)],
 ['club','클럽',k=>/^Club_|^Show_ClubMonitor/.test(k)],
 ['career','직업·스킬·난이도',k=>/^Career_|^Skill_|_Difficulty_Adjustment$|^Decay_Ratio_(Fame|Prestige)$/.test(k)],
 ['money','돈 (청구서·양육비·상속)',k=>/^Bill_|^Pay_|^Inherit_/.test(k)],
 ['save','자동 저장',k=>/^Autosave_|^Show_Autosave/.test(k)],
 ['cheat','치트·건축',k=>/^BB_|^Testing_|^Debug_/.test(k)],
 ['ui','알림·메뉴·기록',k=>/^Show_|^Silence_|^Logging_|^Bypass_Sim_Menus$|^Maximum_Rename_Length$|^Headline_|^Hover_|^Pause_on_Zone$/.test(k)],
 ['etc','기타',k=>true]];
/* 묶음별 MCCC 모듈 파일 (Mods에서 빼서 sscc_격리로 옮길 수 있음). CORE = 본체(mc_cmd_center)에 들어 있어 파일로는 못 빼는 묶음 */
const MODF={cheat:'mc_cheats',clean:'mc_cleaner',dress:'mc_dresser',tuner:'mc_tuner',preg:'mc_pregnancy',woohoo:'mc_woohoo',occ:'mc_occult',pop:'mc_population',look:'mc_cas',career:'mc_career',club:'mc_clubs'};
const CORE=new Set(['save','marr','rel']);
const MHIDE=new Set((()=>{try{return JSON.parse(localStorage.getItem('smsm:mchide')||'[]')}catch(e){return[]}})());const saveMH=()=>{try{localStorage.setItem('smsm:mchide',JSON.stringify([...MHIDE]))}catch(e){}};
/* 모듈 파일 상태: sscc 목록(sscc_item)에서 찾고, 없으면 공용 Mods 맨 위를 직접 봄 */
async function modState(force){if(MC.mst&&!force)return MC.mst;const st={};
  try{const j=await(await rest(`sscc_item?select=id,path,status&path=ilike.*mc_*&limit=500`)).json();
    (Array.isArray(j)?j:[]).forEach(r=>{const f=r.path.split('/').pop().toLowerCase(),stem=f.replace(/\.(ts4script|package)$/,'');if(!/^mc_/.test(stem)||r.status=='missing')return;(st[stem]=st[stem]||[]).push(r)})}catch(e){}
  const sh=PF.st&&PF.st.share;
  /* 실제 파일 위치가 기준: Mods에 있으면 켜짐, 격리 폴더에 있으면 뺌 */
  if(sh)for(const stem of Object.values(MODF))for(const r of st[stem]||[]){const a=r.path.split('/'),nm=a.pop();const at=async top=>{try{let d=await sh.getDirectoryHandle(top);for(const x of a)d=await d.getDirectoryHandle(x);await d.getFileHandle(nm);return true}catch(e){return false}};
    if(await at('Mods'))r.status=r.status=='quarantine'?'ok':r.status;else if(await at('sscc_격리'))r.status='quarantine'}
  if(sh)for(const stem of Object.values(MODF))if(!st[stem]){for(const [dn,stt] of [['Mods','ok'],['sscc_격리','quarantine']]){try{const d=await sh.getDirectoryHandle(dn);for(const x of ['.ts4script','.package']){try{await d.getFileHandle(stem+x);(st[stem]=st[stem]||[]).push({path:stem+x,status:stt})}catch(e){}}}catch(e){}}}
  return MC.mst=st}
function modOff(gk){if(CORE.has(gk))return MHIDE.has(gk)?'hide':'';const f=MODF[gk],L=MC.mst&&MC.mst[f];if(!L||!L.length)return MC.mst?'none':'';return L.every(r=>r.status=='quarantine')?'q':''}
async function modMove(gk,toQ){const stem=MODF[gk],L=(MC.mst||{})[stem]||[],sh=PF.st&&PF.st.share;
  if(!sh)return alert('smsm_공용 폴더를 못 찾았어요. 위 「게임 폴더」에서 폴더를 허용해 주세요.');
  if(await sh.queryPermission({mode:'readwrite'})!=='granted'&&await sh.requestPermission({mode:'readwrite'})!=='granted')return alert('폴더 쓰기 권한이 필요해요');
  const dir=async(parts,c)=>{let d=sh;for(const x of parts)d=await d.getDirectoryHandle(x,{create:c});return d};const bad=[];let ok=0;
  for(const r of L){if((r.status=='quarantine')===toQ)continue;const a=r.path.split('/'),nm=a.pop();
    try{const sd=await dir([toQ?'Mods':'sscc_격리',...a],false),dd=await dir([toQ?'sscc_격리':'Mods',...a],true),fh=await sd.getFileHandle(nm);let done=false;
      if(typeof fh.move==='function'){try{await fh.move(dd);done=true}catch(e){}}
      if(!done){const f=await fh.getFile(),nh=await dd.getFileHandle(nm,{create:true}),w=await nh.createWritable();await w.write(f);await w.close();await sd.removeEntry(nm)}
      if(r.id)await rest(`sscc_item?id=eq.${r.id}`,{method:'PATCH',body:JSON.stringify({status:toQ?'quarantine':'ok'})});ok++}catch(e){bad.push(nm+': '+(e.name||'')+' '+e.message)}}
  await modState(1);if(bad.length)alert('못 옮긴 파일:\n'+bad.join('\n'))}
/* 화면에 안 보이는 내부용 값(잘못 바꾸면 MCCC가 꼬일 수 있음) */
const HIDE=k=>/^Menu_Order$|^DP_|^Appearance_(A|E|T|YA)[FM]_Template$|^Cleaner_ItemCleaner$|^Autosave_CurrentSaveNumber$/.test(k);

/* ---------- 이름·설명 [이름, 설명, 고르기] ---------- */
const L={
/* 수명 */
AgeSpanShort:['사람 수명 — 짧게','게임 수명이 「짧게」일 때 연령대별 날수. 0 = 게임 기본값.'],
AgeSpanNormal:['사람 수명 — 보통','게임 수명이 「보통」일 때 연령대별 날수. 0 = 게임 기본값.'],
AgeSpanLong:['사람 수명 — 길게','게임 수명이 「길게」일 때 연령대별 날수. 0 = 게임 기본값.'],
AgeSpanCatShort:['고양이 수명 — 짧게'],AgeSpanCatNormal:['고양이 수명 — 보통'],AgeSpanCatLong:['고양이 수명 — 길게'],
AgeSpanDogShort:['개 수명 — 짧게'],AgeSpanDogNormal:['개 수명 — 보통'],AgeSpanDogLong:['개 수명 — 길게'],
AgeSpanHorseShort:['말 수명 — 짧게'],AgeSpanHorseNormal:['말 수명 — 보통'],AgeSpanHorseLong:['말 수명 — 길게'],
AgeStopHuman:['이 연령에서 노화 멈춤','고른 연령이 되면 사람 심이 더 이상 자동으로 나이 들지 않아요. 비우면 정상 노화.',s(AG)],
Use_Random_Aging:['무작위 노화','켜면 새 연령대마다 EA가 날수를 조금씩 무작위로 더하거나 빼요(그래서 NPC가 정한 날보다 일찍·늦게 자람). 끄면 정한 날수 그대로.'],
Sims_Are_Immortal:['심이 죽지 않음','켜면 어떤 이유로도 심이 죽지 않아요.'],
Occult_OccultTypeAgeMultiplier:['초자연 종족 수명 배율(%)','종족마다 연령대별 수명을 % 로 늘리거나 줄여요. 100 = 그대로, 200 = 두 배. 다섯 칸은 어린이·청소년·청년·성인·노년 순서로 보여요(MCCC 메뉴 순서 기준, 추정).'],
Occult_OccultTypeMaximumAge:['초자연 종족 노화 멈춤 연령','이 연령이 되면 그 종족은 더 늙지 않아요. 0 = 정상 노화. (기본: 뱀파이어는 청년에서 멈춤)'],
/* 임신·입양 */
Pregnancy_AgePercentage:['무작위 임신 확률(연령별 %)','NPC가 하루 검사 때 임신할 확률. 네 칸은 연령대별 값이에요(순서는 MCCC 메뉴 기준). 0 = 안 함.'],
Pregnancy_AdoptionAges:['입양 아이 연령','같은 성별 커플 등이 입양할 때 고를 수 있는 아이 연령.',m(AG)],
Pregnancy_AdoptionPercentMale:['입양 아이 남자 확률(%)'],
Pregnancy_AgeUpDaysLimit:['노화 직전 임신 막기(일)','허용 연령의 끝까지 이 날수 이하로 남으면 무작위 임신을 안 해요. 0 = 안 막음.'],
Pregnancy_AgeWhenPregnant:['임신 중에도 나이 듦','켜면 임신한 동안에도 현재 연령대 안에서 나이가 들어요.'],
Pregnancy_AllowAffairsPercent:['외도 임신 확률(%)','결혼한 심이 배우자가 아닌 상대와 무작위 임신할 확률.'],
Pregnancy_AllowHomeless:['노숙 가구도 임신 대상','노숙(집 없는) 심도 무작위 임신 대상이 돼요.'],
Pregnancy_AllowMalePregnancy:['남자 임신','허용 / 안 함 / 같은 성별 커플만 중 하나. N = 안 함. 다른 값은 약자가 확실하지 않아서 MCCC 메뉴에서 고르는 걸 권해요.'],
Pregnancy_AutoMarryPercent:['임신하면 결혼 확률(%)','무작위 임신이 생기면 두 심이 결혼해서 같이 살 확률.'],
Pregnancy_BabyMotiveDecay:['신생아 욕구 감소 속도(%)','100 = 보통, 낮을수록 덜 보채고 높을수록 더 보채요.'],
Pregnancy_BypassActiveRomanticInterest:['플레이 심의 연인 제외','지금 플레이하는 심과 진지하게 사귀는 심은 다른 심과 무작위 임신하지 않아요.'],
Pregnancy_BypassBusinessOwnerMoveouts:['사업주 이사 제외','임신 때문에 사업주가 이사 나가지 않아요.'],
Pregnancy_BypassDorms:['기숙사 제외','대학 기숙사 심은 무작위 임신 대상에서 빠져요.'],
Pregnancy_BypassPlayedHouseholds:['플레이한 가구 제외','켜면 한 번이라도 플레이한 가구는 무작위 임신에서 빠져요. 끄면 지금 플레이 중인 가구만 빠져요.'],
Pregnancy_BypassRenters:['세입자 제외','세입자 심은 무작위 임신 대상·상대에서 빠져요.'],
Pregnancy_BypassRobots:['로봇 제외','로봇(서보 등)은 임신 대상·상대에서 빠져요.'],
Pregnancy_CatAgePercentage:['고양이 무작위 임신(%)','두 칸 = 성인·노년.'],
Pregnancy_DogAgePercentage:['개 무작위 임신(%)','두 칸 = 성인·노년.'],
Pregnancy_HorseAgePercentage:['말 무작위 임신(%)','두 칸 = 성인·노년.'],
Pregnancy_DaysToRun:['임신 검사 요일','무작위 임신 검사를 할 요일. 비우면 MCCC 기본.',m(DY)],
Pregnancy_Duration:['임신 기간(일)','임신해서 출산까지 걸리는 날수(1~120).'],
Pregnancy_EnforceFamily:['가족끼리 임신 막기','친척 사이에는 임신하지 않게 해요.'],
Pregnancy_FlagGenderPreferencePercent:['임신 성별 선호 고정 확률(%)','심마다 같은/다른 성별 상대만 고르도록 영구 표시할 확률.'],
Pregnancy_IdenticalOffspringChance:['일란성 쌍둥이 확률(%)','같은 성별 다둥이가 똑같이 생길 확률.'],
Pregnancy_InsiminateGenders:['임신시키는 쪽 성별','같은 성별 임신을 고르지 않았을 때 상대(아빠 쪽) 성별.',m(GD)],
Pregnancy_LimitNS:['동네 이야기 임신도 MCCC 규칙 따르기','EA 「동네 이야기」로 생기는 임신도 MCCC 임신 설정으로 제한해요.'],
Pregnancy_MaxHouseholdChildren:['가구당 최대 아이 수','한 가구에서 평생 낳을 수 있는 아이 수(1~50).'],
Pregnancy_MaxOffspring:['한 번에 최대 아기 수','한 번 출산에 나올 수 있는 최대 아기 수(최대 6).'],
Pregnancy_NSAdoptChildLimit:['동네 이야기 입양 제한(아이)','-1 = 제한 없음, 0 = 입양 안 함, 숫자 = 가구 아이가 이보다 많으면 입양 안 함.'],
Pregnancy_NSAdoptPetLimit:['동네 이야기 입양 제한(반려동물)','-1 = 제한 없음, 0 = 입양 안 함, 숫자 = 반려동물이 이보다 많으면 입양 안 함.'],
Pregnancy_NameInactiveAdoption:['입양 아이 이름 짓기 창','어느 가구의 입양 때 이름 짓기 창을 띄울지. A = 지금 플레이 가구만.'],
Pregnancy_NameInactiveOffspring:['아기 이름 짓기 창','어느 가구의 출산 때 이름 짓기 창을 띄울지. A = 지금 플레이 가구만.'],
Pregnancy_OccupancyType:['임신 상대의 집 조건','',s(OCC)],
Pregnancy_OffspringGenderPercents:['아기 성별 확률(%)','F = 여자, M = 남자. 합이 100이어야 해요.'],
Pregnancy_OffspringTraitsMax:['물려받는 특성 최대 개수','아기가 부모에게서 물려받는 특성 수(1~20).'],
Pregnancy_OffspringTraitsType:['특성 물려받기 방식','안 함 / 최대 개수만큼 / 무작위 개수 중 하나. N = 안 함. 다른 값은 MCCC 메뉴에서 고르는 걸 권해요.'],
Pregnancy_OnlyNSPregnancy:['동네 이야기 임신만','MCCC 무작위 임신은 끄고 EA 「동네 이야기」로만 임신해요.'],
Pregnancy_OppositeSexAdoptionPercent:['이성 커플 입양 확률(%)','이성 커플의 임신이 입양으로 바뀔 확률.'],
Pregnancy_PauseOnPlayableLabor:['플레이 가구 진통 때 알림','다른 플레이 가구 심이 진통을 시작하면 그 가구로 갈지 물어봐요.'],
Pregnancy_PauseSimsPregnancy:['임신 진행 멈춤','고른 그룹의 임신 진행을 멈춰요.',m([['A','지금 플레이 심'],['P','플레이한 가구'],['N','NPC']])],
Pregnancy_PercentWeights:['다둥이 확률표','「한 번에 최대 아기 수」가 N일 때 1명·2명·…이 나올 확률(%). 줄마다 합이 100이어야 해요.'],
Pregnancy_PetAgeToRun:['반려동물 임신 연령','',m([['A','성인'],['E','노년']])],
Pregnancy_PetAllowHomeless:['노숙 반려동물도 임신','떠돌이가 아닌, 집 없는 가구의 반려동물도 대상이 돼요.'],
Pregnancy_PetMaxHouseholdChildren:['반려동물 평생 최대 새끼 수','반려동물 한 마리가 평생 낳는 새끼 수(1~50).'],
Pregnancy_PetMaxOffspring:['반려동물 한 번에 최대 새끼 수','최대 6.'],
Pregnancy_PetPartnerAge:['반려동물 짝 연령','',m([['A','성인'],['E','노년']])],
Pregnancy_RandomMoodDuration:['임신 무작위 기분 시간','무작위 기분이 얼마나 자주·오래 가는지(심 시간).'],
Pregnancy_RelationshipOnly:['관계 있는 상대만 임신','제한 없음 / 결혼한 사이 / 연인 사이 / 우후한 사이 중 하나. N = 제한 없음. 다른 값은 MCCC 메뉴에서 고르는 걸 권해요.'],
Pregnancy_RequireCASPregnancy:['CAS 임신 설정 따르기','CAS의 「임신시킬 수 있음/임신할 수 있음」 설정을 지켜요.'],
Pregnancy_SameOccultOnly:['같은 초자연 종족끼리만','임신 상대를 같은 종족으로 제한해요.'],
Pregnancy_SameSexAdoptionPercent:['동성 커플 입양 확률(%)','100 = 항상 입양.'],
Pregnancy_SameSexPercentage:['동성 임신 허용 확률(%)','조건이 맞을 때 동성 짝을 허용할 확률.'],
Pregnancy_SeedSimAges:['임신 상대(아빠 쪽) 연령','',m(AG.slice(4))],
Pregnancy_SyncChildSurname:['아이 성 맞추기','입양·결혼 뒤 아이 성을 부모와 맞춰요.'],
Pregnancy_TargetSimAges:['임신할 수 있는 연령','',m(AG.slice(4))],
Pregnancy_UseAttractionValues:['끌림 높은 상대 먼저','끌림 수치가 높은 상대부터 찾고, 없으면 무작위.'],
Pregnancy_UseFrameForGender:['체형을 성별로 보기','CAS 체형(남성/여성형)을 성별로 봐요.'],
Pregnancy_UseGenderPreference:['성별 선호 확인','무작위 임신 전에 상대의 성별 선호를 확인해요.'],
Pregnancy_UseRandomMoods:['임신 중 무작위 기분','임신한 심이 때때로 무작위 기분 효과를 받아요.'],
Pregnancy_UseSameAgeGroup:['같은 연령대끼리만','무작위 임신 짝이 같은 연령대여야 해요.'],
Pregnancy_UseTraitsForPregnancy:['특성으로 확률 조정','「아이 싫어함」은 낮추고 「가정적」은 높이는 식으로 특성이 확률에 영향을 줘요.'],
Adopt_Neglected_Child:['방치된 아이는 다른 가구가 입양','사회복지사 대신 다른 가구가 데려가요.'],
Adopt_No_Caregiver:['보호자 없는 아이 입양','가구의 어른이 모두 죽으면 아이를 입양 보낼 수 있어요.'],
Show_BirthNotificationType:['출생 알림','',m(AUD)],Show_BirthNotificationDetails:['출생 알림에 아기 이름','숫자만이 아니라 이름까지 보여요.'],
Show_PregnancyNotificationType:['임신 알림','',m(AUD)],Show_PetPregnancyNotificationType:['반려동물 임신 알림','',m(AUD)],
Show_PregnancyAffairNotificationType:['외도 임신 알림','',m(AUD)],
Show_NSAdoptionType:['동네 이야기 입양 알림','',m(AUD)],Show_NSPregnancyType:['동네 이야기 임신 알림','',m(AUD)],Show_NSPetAdoption:['동네 이야기 반려동물 입양 알림'],
/* 우후 */
Woohoo_AllowFamily:['가족끼리 연애','친척 사이 연애 행동을 허용해요.'],
Woohoo_AllowGhostTFB:['유령 아기 갖기 시도','유령도 아기 갖기 시도를 하거나 받을 수 있어요.'],
Woohoo_AllowTFB:['아기 갖기 시도 허용','끄면 위험한 우후로만 임신해요.'],
Woohoo_AllowTeens:['청소년 연애 허용','어른과 청소년 사이 연애(아기 갖기 시도 포함)를 허용해요. 신중히.'],
Woohoo_AutonomousMinRestTime:['자율 우후 간격(시간)','자율 우후를 다시 하기까지 최소 시간(0~24).'],
Woohoo_AutonomousTryForBaby:['자율 아기 갖기 시도'],Woohoo_AutonomousWoohoo:['자율 우후','심이 스스로 우후를 시작할 수 있어요.'],
Woohoo_BedSharing:['아무나 같은 침대에서 자기'],
Woohoo_BirthControlAllMoods:['피임은 아무 기분에서나','「설렘」 기분이 아니어도 피임 행동이 보여요.'],
Woohoo_BirthControlDuration:['피임 효과 시간(시간)','1~24.'],
Woohoo_DisableJealousy:['질투 끄기','연애 행동을 봐도 다른 심이 질투하지 않아요.'],
Woohoo_ElderTryForBaby:['노년 아기 갖기 시도'],
Woohoo_ExtremeWoohoo:['자율 우후 훨씬 자주','자율 우후가 켜져 있어야 해요.'],
Woohoo_FriendlierWoohooPartner:['조금 친해도 우후 가능','친밀도가 낮아도 청할 수 있고 거절이 줄어요.'],
Woohoo_NudeInHotSprings:['온천 우후 때 알몸'],Woohoo_NudeInHotTub:['온수 욕조 우후 때 알몸'],Woohoo_NudeInSauna:['사우나 우후 때 알몸'],Woohoo_NudeInShower:['샤워 우후 때 알몸'],
Woohoo_NudeSpa:['스파(마사지·머드) 때 알몸'],Woohoo_NudeWoohoo:['침대 우후 때 알몸'],Woohoo_NudeWorkout:['운동 기구 쓸 때 알몸'],Woohoo_NudeYoga:['요가 때 알몸'],
Woohoo_NudeWoohooGender:['알몸이 되는 성별','비우면 아무도.',m(GD)],
Woohoo_NudityAges:['알몸 허용 연령','',m(AG.slice(4))],
Woohoo_OppositeSexPregnantSim:['이성 커플에서 임신하는 쪽','F = 여자, M = 남자, T = 받는 쪽, I = 건 쪽 (쉼표로 여럿).',m([['F','여자'],['M','남자'],['T','받는 쪽'],['I','건 쪽']])],
Woohoo_SameSexPregnantSim:['동성 커플에서 임신하는 쪽','',m([['T','받는 쪽'],['I','건 쪽']])],
Woohoo_RemainNude:['우후 뒤 알몸 유지','잠옷으로 갈아입지 않아요.'],
Woohoo_RiskyWoohooPercents:['위험한 우후 임신 확률(연령별 %)','보통 우후로 임신할 확률. 네 칸은 연령대별(MCCC 메뉴 순서).'],
Woohoo_SameSexTryForBaby:['동성 아기 갖기 시도'],
Woohoo_SleepyWoohoo:['우후 뒤 손님이 자고 감','밤 10시~새벽 4시 침대 우후 뒤 방문한 심이 자요.'],
Woohoo_TryForBabyPercent:['아기 갖기 시도 성공 확률(%)'],
Woohoo_UseBirthControl:['피임 행동 보이기'],Woohoo_UseFertileInRisky:['위험한 우후에 「다산」 반영'],
Woohoo_UsePrivacy:['우후 때 다른 심 내보내기'],Woohoo_UseWoohooSkill:['우후 스킬 쓰기','MC Woohoo의 선택 스킬을 켜요.'],
/* 결혼 */
Marriage_AgePercentage:['무작위 결혼 확률(연령별 %)','네 칸은 연령대별(MCCC 메뉴 순서). 0 = 안 함.'],
Marriage_AllowHomeless:['노숙 가구도 결혼 대상'],
Marriage_BypassActiveRomanticInterest:['플레이 심의 연인 제외','지금 플레이하는 심과 진지하게 사귀는 심은 다른 심과 결혼하지 않아요.'],
Marriage_BypassDorms:['기숙사 제외'],Marriage_BypassPlayedHouseholds:['플레이한 가구 제외','끄면 지금 플레이 중인 가구만 빠져요.'],
Marriage_BypassRenters:['세입자 제외'],Marriage_BypassRobots:['로봇 제외'],
Marriage_ConflictTraitsList:['함께 못 사는 특성 짝','이 특성 짝끼리는 무작위 결혼을 안 해요. (MCCC 메뉴에서 정하는 걸 권해요)'],
Marriage_RequiredTraitsList:['꼭 필요한 특성 짝','한쪽이 이 특성이면 상대도 짝 특성이 있어야 해요. (MCCC 메뉴에서 정하는 걸 권해요)'],
Marriage_DaysToRun:['결혼 검사 요일','',m(DY)],
Marriage_FlagGenderPreferencePercent:['결혼 성별 선호 고정 확률(%)'],
Marriage_ManualRenameSpouses:['결혼 때 성 고르기 창','어느 결혼에서 성을 직접 고르는 창을 띄울지. A = 지금 플레이 가구만.'],
Marriage_MoveFamilies:['아이도 같이 이사','결혼해서 이사하는 심의 아이가 함께 가요.'],
Marriage_OccupancyType:['결혼 상대의 집 조건','',s(OCC)],
Marriage_RemoveServiceRoleLimit:['서비스 NPC와 결혼 허용','EA의 서비스 역할 심 결혼 제한을 없애요.'],
Marriage_RenameOppositeSex:['이성 결혼 때 성','',s([['N','안 바꿈'],['M','남자 성으로'],['F','여자 성으로'],['R','무작위'],['RN','무작위(안 바꿈 포함)']])],
Marriage_RenameSameGender:['동성 결혼 때 성 바꾸기'],
Marriage_RequireCASPregnancy:['임신 가능한 짝만 결혼','한쪽은 임신시킬 수 있고 한쪽은 임신할 수 있어야 해요(CAS 설정 기준).'],
Marriage_SameNeighborhood:['같은 동네끼리만','결혼 상대가 같은 동네여야 하는지. N = 상관없음.'],
Marriage_SameOccultOnly:['같은 초자연 종족끼리만'],Marriage_SameSexPercentage:['동성 결혼 허용 확률(%)'],
Marriage_SpouseGenders:['배우자 성별','',m(GD)],Marriage_SpouseSimAges:['배우자 연령','',m(AG.slice(4))],Marriage_TargetSimAges:['결혼할 수 있는 연령','',m(AG.slice(4))],
Marriage_UseAttractionValues:['끌림 높은 상대 먼저'],Marriage_UseFrameForGender:['체형을 성별로 보기'],Marriage_UseGenderPreference:['성별 선호 확인'],
Marriage_UseSameAgeGroup:['같은 연령대끼리만'],Marriage_UseTraitsForMarriage:['특성으로 확률 조정','「외톨이」·「구속 싫어함」은 확률을 낮춰요.'],
Show_MarriageNotificationType:['결혼 알림','',m(AUD)],
/* 관계 */
Relationship_BreakupMarriagePercent:['부부 이별 확률(%)','관계가 나빠진 부부가 헤어질 확률. 0 = 안 함.'],
Relationship_BreakupMoveoutOffspring:['이별 때 아이도 같이 이사(%)'],
Relationship_BreakupMoveoutSim:['이별 때 누가 나가나','0 = 아무도 안 나감, 그 밖은 MCCC 메뉴의 선택지 번호.'],
Relationship_BreakupPercent:['커플 이별 확률(%)','0 = 안 함.'],
Relationship_BypassAncestral:['조상 가구는 이별·동거로 안 떠남'],Relationship_BypassPlayedHouseholds:['플레이한 가구 제외'],
Relationship_MoveinAges:['동거 가능 연령','',m(AG.slice(5))],Relationship_MoveinHomeless:['노숙 가구로도 동거'],
Relationship_MoveinPercent:['연인 동거 확률(%)','0 = 안 함.'],Relationship_MoveinRomanceAmt:['동거에 필요한 로맨스 수치','기본 50(연인 단계).'],
Decay_Ratio_Friendship:['우정 감소 속도(%)','0 = 줄지 않음, 100 = 보통, 클수록 빨리 줄어요.'],
Decay_Ratio_Romantic:['로맨스 감소 속도(%)','0 = 줄지 않음, 100 = 보통.'],
Friendship_Difficulty_Adjustment:['우정 쌓기 속도','-50(느리게) ~ 10(빠르게), 0 = 보통.'],Romance_Difficulty_Adjustment:['로맨스 쌓기 속도','-50 ~ 10, 0 = 보통.'],
Show_RelChangeNotificationType:['관계 변화 알림','',m(AUD)],
RelationshipCullingType:['관계 정리 방식','',s([['E','EA 기본'],['D','끄기'],['C','MC Cleaner']])],
/* 인구 */
Population_AllowHomelessMoveIn:['노숙 가구가 빈집에 입주','침대가 있는 빈집에 들어와 살아요.'],
Population_AllowNoClowns:['광대 지나가기 끄기'],
Population_BarNights:['바 테마의 밤 초대','초대를 받을 바 이벤트(약자). 지우면 그 밤은 초대 안 옴.'],
Population_ButlerAges:['집사 연령','',m(AG.slice(4))],
Population_BypassAncestralMoveouts:['조상 가구는 이사 안 함','혼자 사는 심·노인을 조상 가구에서 내보내지 않아요.'],
Population_BypassBusinessOwnerMoveouts:['사업주 이사 제외'],
Population_BypassCulling:['심 정리(컬링) 끄기','EA가 오래 안 쓴 심을 지우는 걸 막아요. 게임을 다시 켜야 적용.'],
Population_BypassPlayedHouseholds:['플레이한 가구 제외','이사·양로원 대상에서 빼요.'],
Population_DisableImmortalSims:['특별 NPC도 늙고 죽게','고른 특별 심(약자: CL·JH·GTW·SV·SN 등)이 나이 들고 죽어요. 비우면 EA 기본.'],
Population_EnforceVampireHomes:['뱀파이어는 뱀파이어 소굴에만 입주'],
Population_HomelessApartmentPercent:['노숙 가구 아파트 입주 확률(%)'],
Population_ImportBypassAppearance:['라이브러리 심 외모 고정'],
Population_ImportSimNameChoice:['라이브러리 심 이름이 겹칠 때','MCCC 메뉴의 선택지 약자.'],
Population_LimitNS:['동네 이야기 이사 제한','동네 이야기의 노숙 입주·조상 가구 분가를 막아요.'],
Population_MatchCasToFrame:['체형에 맞춰 CAS 설정','옷·임신·화장실 설정을 체형에 자동으로 맞춰요.'],
Population_MaxSimsInZone:['한 부지 최대 심 수','5~200. 높이면 무거워져요.'],
Population_MaximumHomeless:['최대 노숙 가구 수','-1 = 제한 없음.'],
Population_MaximumHouseholdPets:['입주 가구 최대 반려동물','-1 = 제한 없음.'],
Population_MoveOutEldersType:['노인 양로원 보내기','모두 / 안 함 / 조상 가구 빼고 중 하나. 비우면 MCCC 기본. 값은 MCCC 메뉴에서 고르는 걸 권해요.'],
Population_MoveOutSingleSim:['혼자 사는 심 이사'],Population_MoveOutSingleSimHome:['혼자 사는 심 이사 방식'],
Population_MoveTeenDependent:['청소년은 부모 따라 이사','청소년 혼자 이사하지 않아요.'],
Population_MovingBypassDorms:['기숙사 심은 이사 제외'],
Population_NumAdjustLot:['심 수를 늘릴 부지 종류','최대 심 수까지 늘려도 되는 부지 종류(약자: GYM 체육관, LIB 도서관, BAR 바, PAR 공원, RES 식당 등).'],
Population_OpenHouses:['비워 둘 빈집 수','높으면 노숙 가구가 입주를 못 해요.'],
Population_PercentAdult:['새 노숙 심: 성인 확률(%)'],Population_PercentElder:['새 노숙 심: 노년 확률(%)'],Population_PercentMale:['새 노숙 심: 남자 확률(%)'],
Population_PercentBaby:['새 노숙 아이: 신생아 확률(%)'],Population_PercentInfant:['새 노숙 아이: 영아 확률(%)'],Population_PercentToddler:['새 노숙 아이: 유아 확률(%)'],Population_PercentChild:['새 노숙 아이: 어린이 확률(%)'],
Population_PercentFemaleFrame:['남자에게 여성 체형 확률(%)'],Population_PercentMaleFrame:['여자에게 남성 체형 확률(%)'],
Population_RandomChallengeLotType:['무작위 부지 도전 적용 부지','A = 지금 플레이 부지만 (그 밖에 주거 부지·모든 부지 선택지가 있어요).'],
Population_RandomChallengeMaxNum:['무작위 부지 도전 개수','0보다 크면 기능이 켜져요.'],
Population_RandomChallengeMaxTime:['부지 도전 바뀌는 간격','1~100.'],
Population_RandomChallengeTimeUnits:['부지 도전 간격 단위','SD = 심 날 (심 시간 단위도 있어요).'],
Population_RandomLimitHouseholdType:['가져올 라이브러리 가구 종류','A = 저장된 모든 가구.'],
Population_RandomUseTrayGenderSet:['가져온 심의 성별 설정 유지'],Population_RandomUseTrayOutfits:['가져온 심의 옷도 가져오기'],
Population_RandomUseTraySimPercent:['라이브러리 심으로 대체 확률(%)','새로 생기는 마을 심을 내 라이브러리(트레이) 심으로 바꿀 확률. 100 = 라이브러리 심만.'],
Population_RandomizeVisitingSims:['방문 심 순서 섞기'],
Population_ReaperStopStalking:['저승사자 배회 끄기','죽음이 있을 때만 나타나요.'],
Population_RunDresser:['새 마을 심에 Dresser 정리 실행'],
Population_UseTagsOnImportSims:['라이브러리 가구 태그로 거르기','가구 설명의 태그로 가져올지 정해요.'],
Allow_NS_Deaths:['동네 이야기 무작위 죽음','끄면 동네 이야기로 인한 무작위 죽음이 없어요.'],
Neighborhood_Action_Plan_Bypass:['투표에서 뺄 동네 정책'],
Maximum_Household_Size:['최대 가구 인원','기본 8, 최대 104. 8 넘는 가구를 CAS로 열면 위험해요.'],
Sim_Death_Only_On_Lot:['저승사자는 지금 부지에서만'],
Show_MovingNotificationType:['이사 알림','',m(AUD)],Show_NSPopulationType:['동네 이야기 이사 알림','',m(AUD)],Show_NSDeathType:['동네 이야기 죽음 알림','',m(AUD)],
Show_NSCareerType:['동네 이야기 직업 알림','',m(AUD)],Show_HouseEmptyNotification:['빈집 알림'],
Show_DeathNotificationType:['죽음 알림','',m(AUD)],Show_PetDeathNotificationType:['반려동물 죽음 알림','',m(AUD)],
/* 오컬트 */
Occult_AbductionAges:['외계인 납치 연령','',m(AG.slice(4))],Occult_AbductionAllowNPC:['길거리 NPC도 납치'],
Occult_AbductionDuration:['납치 가능 시간(시간)','시작 시각부터 몇 시간 동안 납치가 일어날 수 있는지.'],
Occult_AbductionPregnancyAges:['납치 임신 연령','',m(AG.slice(4))],Occult_AbductionPregnancyGenders:['납치 임신 성별','',m(GD)],
Occult_AbductionStartHour:['납치 시작 시각(0~23시)'],
Occult_AgePercentage:['납치 임신 확률(연령별 %)'],
Occult_AlienFrequency:['외계인 납치 빈도','',s([['0','없음'],['N','보통'],['H','자주'],['A','거의 항상']])],
Occult_AlienPollinatorGenders:['외계인 수분자 성별','',m(GD)],
Occult_ForceAlienDisguiseType:['외계인 변장','비우면 EA 기본.'],Occult_ForceDarkform:['뱀파이어는 어둠 형태로 시작'],
Occult_ForceMermaidForm:['인어는 인어 모습으로 시작'],Occult_HideFairyWings:['요정 날개 숨기고 등장'],
Occult_IgnoreCasOnAbduction:['납치 임신은 CAS 설정 무시'],
Occult_MaximumAliens:['최대 외계인 수','-1 = 제한 없음.'],Occult_MaximumFairies:['최대 요정 수','-1 = 제한 없음.'],Occult_MaximumMermaids:['최대 인어 수','-1 = 제한 없음.'],
Occult_MaximumSpellcasters:['최대 마법사 수','-1 = 제한 없음.'],Occult_MaximumVampires:['최대 뱀파이어 수','-1 = 제한 없음.'],Occult_MaximumWerewolves:['최대 늑대인간 수','-1 = 제한 없음.'],
Occult_RiskyVampNeedCreation:['뱀파이어 만들기 능력 있을 때만'],Occult_RiskyVampNotification:['뱀파이어가 생기면 알림'],
Occult_RiskyVampPercentages:['흡혈로 뱀파이어가 될 확률(%)','네 칸 = 흡혈 방식 네 가지.'],
Occult_TimeBetweenAbductions:['납치 사이 최소 시간(시간)'],
Occult_UseCustomPregnancy:['초자연 아기 확률 직접 정하기','켜야 아래 「아기 확률」 설정들이 적용돼요.'],
Occult_VampireExpAdjustment:['뱀파이어 성장 속도','-10(느리게) ~ 10(빠르게).'],Occult_VampireSkillOnAgeUp:['NPC 뱀파이어 나이 들 때 레벨 업'],
/* 외모 */
Appearance_AgeupChangeWalkstyle:['나이 들 때 기본 걸음걸이 적용'],Appearance_ApplyTemplate:['체형 범위 적용 시점','',s([['','직접'],['A','나이 들 때'],['Z','부지에 들어올 때']])],
Appearance_FemaleFitLimits:['여자 근육 범위','-100(마름) ~ 100(근육).'],Appearance_FemaleLeanLimits:['여자 살집 범위','-100(앙상) ~ 100(통통).'],
Appearance_MaleFitLimits:['남자 근육 범위'],Appearance_MaleLeanLimits:['남자 살집 범위'],
Appearance_MonitorPhysique:['체형 범위 지키기','청소년·어른의 근육·살집을 위 범위 안으로 맞춰요.'],
Appearance_ParentAppearanceVariance:['부모 닮음 오차(±%)','MCCC 메뉴: Parent Appearance Variance (부모 외모 사용·Use Parent Physical Attributes가 켜져 있을 때만 쓰여요).'],Appearance_UseParentAppearance:['부모 외모 사용 (청소년이 부모 체형 닮기)','MCCC 메뉴: Use Parent Physical Attributes. 유전 모드(Genetics Overhaul·Realistic Genetics 등)를 쓰면 꺼 두세요 — 둘이 겹쳐서 덮어써요.'],
Appearance_UseParentFacialDetails:['부모 얼굴 디테일 물려받기','MCCC 메뉴: Use Parent Facial Details. 유전 모드(Genetics Overhaul·Realistic Genetics 등)를 쓰면 꺼 두세요 — 둘이 겹쳐서 덮어써요.'],Appearance_UseParentSkinTones:['부모 피부색 사용 (섞지 않고 한 명 것 그대로)','MCCC 메뉴: Use Parent Skintones. 섞지 않고 부모 중 한 명의 커스텀 피부색을 써요. 유전 모드(Genetics Overhaul·Realistic Genetics 등)를 쓰면 꺼 두세요 — 둘이 겹쳐서 덮어써요.'],
CAS_AutoCelebrityWalkstyle:['유명인 걸음걸이 자동','명성 4단계가 되면 유명인 걸음걸이로.'],CAS_BypassBlueBabies:['파란 아기 막기','아기 피부가 파랑·초록·보라가 되지 않게 해요.'],
CAS_Trait_Blacklist:['무작위로 안 줄 특성','무작위·나이 들 때 붙지 않게 할 특성 목록.'],CAS_Pet_Trait_Blacklist:['무작위로 안 줄 반려동물 특성'],
Full_Edit_CAS:['CAS 전체 편집 모드','CAS 수정을 열 때 cas.fulleditmode를 켜요.'],
/* Dresser */
Dresser_ChangeOutfitAfterCareerF:['여자 퇴근 뒤 갈아입을 옷','비우면 작업복 그대로.'],Dresser_ChangeOutfitAfterCareerM:['남자 퇴근 뒤 갈아입을 옷','비우면 작업복 그대로.'],
Dresser_CleanBathingOutfit:['목욕 옷 자동 정리','열 때 기본 몸 부위로 되돌려요.'],Dresser_CopyPasteFacepaint:['메이크업 복사 때 페이스페인트도'],
Dresser_CustomItemsOnly:['CC 아이템만 대상','정리할 때 CC만 봐요(느려짐).'],
Dresser_FacialHairAges:['수염이 생길 수 있는 연령','',m(AG.slice(4))],Dresser_FacialHairPercent:['나이 들 때 수염 생길 확률(연령별 %)'],
Dresser_IncludeDarkFormMakeup:['어둠 형태에도 메이크업 규칙'],Dresser_IncludeDarkFormOutfits:['어둠 형태 옷도 정리'],
Dresser_MakeupAges:['메이크업 허용 연령','고르지 않은 연령은 메이크업이 지워져요.',m(AG.slice(4))],
Dresser_MakeupGenders:['메이크업 허용 성별','',m(GD)],Dresser_MakeupIncludesFacePaint:['메이크업 지우기에 페이스페인트 포함'],
Dresser_MakeupOutfits:['메이크업 규칙 적용 옷','',m(OUT)],Dresser_MaximumMultipleOutfits:['옷 종류별 최대 벌 수'],
Dresser_MultipleOutfitAges:['여러 벌 받을 연령','',m(AG.slice(3))],Dresser_MultipleOutfitGenders:['여러 벌 받을 성별','',m(GD)],
Dresser_OnlyUseSavedOutfits:['저장된 옷만 쓰기'],Dresser_PercentMultipleOutfits:['새 심이 여러 벌 받을 확률(%)'],
Dresser_PercentUseCustomSkinTone:['새 NPC 커스텀 피부색 확률(%)'],Dresser_ReplaceSituationOutfits:['상황 옷 바꾸기','이상한 상황 옷(파티 등)을 다른 옷으로 바꿔요.'],
Dresser_RunMakeupCheck:['메이크업 정기 검사','0·2·4일에 메이크업 규칙대로 더하고 지워요.'],Dresser_RunOnAgeUp:['나이 들 때 Dresser 정리할 연령','',m(AG.slice(4))],
Dresser_SituationUseStandardOutfits:['상황에서 저장된 옷 입기','무작위 옷 대신 심의 원래 옷.'],
/* Tuner */
Tuner_AllowMonsterUnderBed:['침대 밑 괴물','끄면 괴물과 유아 악몽이 없어요.'],Tuner_AllowMoodDeath:['감정으로 죽음','끄면 극단적인 감정으로 죽지 않아요.'],
Tuner_AllowMultipleBFFs:['단짝 여러 명'],Tuner_AllowTeenAskMoveIn:['청소년 동거 제안'],
Tuner_ArchiveInteractions:['끝난 자율 행동 기록'],Tuner_MaximumArchive:['자율 행동 기록 최대 수'],
Tuner_AutoClean:['자율 청소'],Tuner_AutoFlirty:['자율 추파','끄면 스스로 하는 추파·로맨스 행동이 없어요.'],Tuner_AutoGarden:['자율 정원 가꾸기'],
Tuner_AutoMarriage:['자율 결혼'],Tuner_AutoMean:['자율 못된 행동'],Tuner_AutoMischief:['자율 장난'],Tuner_AutoProposal:['자율 청혼·데이트 신청'],Tuner_AutoRepair:['자율 수리'],
Tuner_Child_Baby_Care:['어린이가 아기 돌보기'],Tuner_Child_Pay_Bills:['어린이가 청구서 내기'],
Tuner_DisableWitnessDeath:['죽음 구경 끄기','근처 심이 죽음을 보러 몰려오지 않아요.'],
Tuner_FriendlyAskSingle:['「애인 있어?」를 친근한 대화로'],Tuner_FriendlyStayNight:['「자고 가」를 친근한 대화로'],
Tuner_InstantUpgrade:['업그레이드 즉시','부품 없이 바로 업그레이드돼요.'],Tuner_KissesAlwaysAvailable:['키스 항상 가능','기분·대기시간 상관없이.'],
Tuner_StopRandomFlirting:['무작위 추파 막기','「자율 추파」보다 우선해요.'],
MotiveDecay_Sims:['심 욕구 감소 속도(%)','100 = 보통, 0 = 줄지 않음.'],MotiveDecay_Vampires:['뱀파이어 욕구 감소 속도(%)'],
MotiveDecay_Cats:['고양이 욕구 감소 속도(%)'],MotiveDecay_Dogs:['개 욕구 감소 속도(%)'],MotiveDecay_Horses:['말 욕구 감소 속도(%)'],
Put_Away_Books_Fix:['숙제 다 하면 인벤토리로'],Teleport_Sims_Overlap:['순간이동한 심을 겹쳐 놓기'],
Game_Time_Speed:['게임 시간 속도','심 시간과 실제 시간 비율. 클수록 하루가 길어져요. MCCC도 바꾸지 말라고 권해요.'],
Allow_Teen_Parenting:['청소년도 육아 스킬'],
/* Cleaner */
Cleaner_BypassFamilyGhosts:['가족 유령은 정리 안 함'],Cleaner_CleanCulled:['지워진·유령 심 매주 정리','0일 자정에.'],
Cleaner_CleanPetRelationships:['반려동물 관계 정리 기준','MCCC 메뉴 약자(Z·C·A·F).'],Cleaner_CleanRelationships:['관계 정리 대상','두 값: 어느 심 / 어느 관계 단계(MCCC 메뉴 약자).'],
Cleaner_CleanupMultiRelations:['가족 사이 배우자 관계 정리','가계도가 꼬이는 걸 막아요.'],Cleaner_DetailLogging:['자세한 정리 기록'],
Cleaner_LeaveRelationshipCount:['남길 관계 수','관계가 이 수가 되면 정리를 멈춰요.'],
Cleaner_MatchGlasses:['안경을 모든 옷에','목욕·잠옷·수영복 빼고.'],Cleaner_MatchMedicalDevices:['의료 기기를 모든 옷에'],
Cleaner_SyncHouseholdNames:['가구 이름을 성에 맞추기'],Cleaner_SyncMarriedNames:['부부 성 맞추기'],
/* 클럽 */
Club_BypassPlayedHouseholds:['클럽 채우기에서 플레이한 가구 제외'],Club_ClubMemberCount:['클럽 최대 인원','최대 50(일부는 클럽 특전 필요).'],
Club_MaximumClubCount:['한 심이 들 수 있는 클럽 수'],Club_MonitorMembers:['빈 클럽 자리 자동 채우기'],Club_OpenMemberSlots:['비워 둘 클럽 자리','0~7.'],
Show_ClubMonitorNotifications:['클럽 가입 알림'],
/* 직업·스킬 */
Career_ChildrenQuitSchool:['어린이 학교 그만두기 명령'],Career_TeensQuitSchool:['청소년 학교 그만두기 명령'],
Career_Decay_Ratio_SecretSociety:['비밀 결사 진행도 감소(%)'],Career_Difficulty_Adjustment:['직업 진행 속도','-50(느리게) ~ 10(빠르게).'],
Career_FillCareerInactiveOnly:['직업 배정에서 플레이한 가구 제외'],Career_Homework_Speed:['학교 숙제 속도','-3 ~ 50.'],
Career_LimitNS:['동네 이야기 직업 변화 제한'],Career_University_Difficulty_Adjustment:['대학 진행 속도','-50 ~ 10.'],Career_University_Homework_Speed:['대학 과제 속도','-3 ~ 50.'],
Skill_Cheats_Bypass:['스킬 치트에서 뺄 스킬'],Skill_Difficulty_Adjustment:['스킬 오르는 속도','-50(느리게) ~ 10(빠르게).'],
Skill_Difficulty_Blacklist:['속도 조정에서 뺄 스킬'],Skill_Difficulty_Whitelist:['속도 조정할 스킬만'],Skill_Freeze_List:['안 오르게 멈출 스킬'],
Fame_Difficulty_Adjustment:['명성 오르는 속도','-50 ~ 10.'],LifeSkill_Difficulty_Adjustment:['성품 가치관 속도','-50 ~ 10.'],
Prestige_Difficulty_Adjustment:['가문 명성 오르는 속도','-50 ~ 10.'],
Decay_Ratio_Fame:['명성 감소 속도(%)','100 = 보통, 0 = 안 줄어듦.'],Decay_Ratio_Prestige:['가문 명성 감소 속도(%)','0 ~ 500.'],
/* 돈 */
Bill_AutoPay:['청구서 자동 납부'],Bill_Amount_Percent:['집 청구서 조정(%)','0 = 그대로, 음수면 줄고 양수면 늘어요.'],Bill_AmountPercentApartment:['아파트 청구서 조정(%)'],
Pay_Child_Support_Percent:['양육비 비율(%)','아이 한 명당, 재산 기준(1~1000).'],
Pay_Child_Support_Type:['양육비 내는 경우','',s([['N','안 냄'],['A','모두'],['M','결혼했던 부모'],['U','결혼 안 한 부모']])],
Inherit_Sim_Type:['상속하는 심','죽을 때 재산을 배우자·자녀에게 남길 심 종류(MCCC 메뉴 약자, 0 = 안 함).'],Inherit_Spouse_First:['배우자가 먼저 상속'],
/* 자동 저장 */
Autosave_Enabled:['자동 저장 켜기'],Autosave_IntervalAmount:['저장 간격','아래 단위로 몇 번마다(최대 24).'],
Autosave_IntervalType:['저장 간격 단위','RH = 실제 시간(기본). 심 시간·심 날·알람 전도 있는데 약자는 MCCC 메뉴에서 고르는 걸 권해요.'],
Autosave_MaxSaveNumber:['돌려 쓸 저장 칸 수','최대 10.'],Autosave_Name:['자동 저장 이름','뒤에 번호가 붙어요.'],
Autosave_HexSlotNumber:['시작 저장 슬롯 번호(16진수)'],Autosave_ShowConfirmation:['저장 전에 물어보기'],Show_AutosaveNotifications:['자동 저장 알림'],
/* 치트 */
BB_Debug_Objects_Enabled:['bb.showhiddenobjects 항상 켜기','디버그 물건 보이기.'],BB_Free_Build_Enabled:['무료 건축(freebuild) 항상'],
BB_Ignore_Unlocks_Enabled:['잠금 물건 항상 보이기'],BB_Move_Objects_Enabled:['moveobjects 항상 켜기'],BB_Show_Live_Objects:['showliveeditobjects 항상'],
Testing_Cheats_Enabled:['testingcheats 항상 켜기'],Debug_Cheats_Enabled:['Shift 메뉴에 디버그 명령'],
/* 알림·메뉴 */
Headline_Effects_Enabled:['머리 위 효과','끄면 게임을 켤 때마다 플럼밥·말풍선·생각풍선 같은 머리 위 효과를 숨겨요.'],
Hover_Effects_Enabled:['마우스 올림 테두리','끄면 물건·심에 마우스를 올렸을 때 나오는 테두리를 숨겨요.'],
Show_Notifications:['MCCC 알림 전체','끄면 아래 알림 설정이 모두 꺼져요.'],
Show_AgeUpNotificationType:['나이 듦 알림','',m(AUD)],Show_NPCBirthdayNotifications:['NPC 생일 미리 알림'],
Show_VersionCheckNotification:['MCCC 새 버전 확인','N = 안 함 (게임 업데이트 때만·항상도 있어요).'],
Show_Sim_Menu_Type:['심 MCCC 메뉴','A = 항상, ASH = Shift 누를 때만, N = 안 보임. (S·SSH·R은 MCCC 메뉴의 다른 선택지)'],
Show_Cheats_Menu_Type:['우편함 치트 메뉴','',s(MENU)],Show_Computer_Menu_Type:['컴퓨터 MCCC 메뉴','안 보임이면 명령어(mc_settings)로만.',s(MENU)],
Show_Gnome_Menu_Type:['정원 요정 메뉴','항상 / Shift 누를 때만 / 안 보임. N = 안 보임.'],
Silence_Phone_Texts:['휴대폰 문자 조용히','',s([['A','모두'],['F','축제만'],['N','안 함']])],
Logging_Enabled:['로그 남기기','mc_cmd_center.log 파일에.'],Logging_Append:['로그 이어 쓰기','켤 때마다 새로 쓰지 않고 이어서.'],Logging_LessLENotes:['오류(LE) 알림 줄이기','부지마다 첫 번째만.'],
Bypass_Sim_Menus:['숨길 심 메뉴'],Maximum_Rename_Length:['이름 최대 글자 수','성·이름 각각.'],
Pause_on_Zone:['화면 이동 때 일시정지']};

/* ---------- 상태 ---------- */
const MC={diag:[],src:'me',oth:{},a:'',cfg:null,orig:null,txt:'',path:null,mtime:0,ini:null,iniOrig:null,iniTxt:'',iniM:0,q:'',g:'',chg:false,err:'',busy:false,pet:false};
const J=v=>JSON.stringify(v);
const isNumObj=v=>v&&typeof v=='object'&&!Array.isArray(v)&&Object.values(v).every(x=>typeof x=='number');
async function findCfg(dir,pre,dep){for await(const[n,h]of dir.entries()){if(h.kind==='file'&&n.toLowerCase()==='mc_settings.cfg')return h;}
  for await(const[n,h]of dir.entries()){if(h.kind==='directory'&&dep<6&&!/^_|smsm-off/i.test(n)){const r=await findCfg(h,pre+n+'/',dep+1);if(r)return r}}return null}
const say=t=>{const e=document.getElementById('mcsay');if(e)e.textContent=t||''};
/* 공용(또는 첫 준비 전 The Sims 4) Mods의 mc_settings.cfg */
async function liveCfg(){const st=PF.st;let mods=null;const rh=await remembered('fh:mc',MC.ask);if(rh){dg('mc_settings.cfg (직접 고른 파일)',true);return rh}
  if(st&&st.share){try{mods=await st.share.getDirectoryHandle('Mods');dg('공용 Mods',true,'smsm_공용/Mods')}catch(e){dg('공용 Mods',false,en(e))}}else dg('공용 폴더(smsm_공용)',false,'못 찾음');
  if(!mods){const R=await (async()=>{const h=window.Media&&Media.folder&&Media.folder.own?await Media.folder.own('smsm-s4'):null;return h})();if(R){if(await R.queryPermission({mode:'readwrite'})!=='granted'&&await R.requestPermission({mode:'readwrite'})!=='granted')throw new Error('심즈4 폴더 쓰기를 허용해 주세요');mods=await R.getDirectoryHandle('Mods')}}
  if(!mods)throw new Error('Mods 폴더를 몰라요. 플레이 탭에서 「Electronic Arts 폴더 연결」을 먼저 해 주세요.');
  try{const h=await mods.getFileHandle('mc_settings.cfg');dg('mc_settings.cfg',true,'Mods 바로 안');return h}catch(e){dg('mc_settings.cfg (Mods 바로 안)',false,en(e))}say('MCCC 설정 파일을 찾는 중…');const h=await findCfg(mods,'',0);dg('mc_settings.cfg (하위 폴더)',!!h);if(!h)dg('폴더 목록에 보이나',false,await seeNames(mods,/\.cfg$/i));return h}
async function playDir(pid,create){const st=PF.st;if(!st||!st.share)return null;try{return await (await st.share.getDirectoryHandle('플레이설정',{create:!!create})).getDirectoryHandle(pid,{create:!!create})}catch(e){return null}}
/* 크롬이 폴더 안의 .cfg·.ini 파일을 이름으로 열지 못하게 막는 경우(Name is not allowed)가 있어서,
   한 번 「직접 고르기」로 고른 파일을 이 PC에 기억해 두고 먼저 씀 (eaIdb 'fh:mc'·'fh:ini') */
async function remembered(key,ask){try{const h=await eaIdb('get',key);if(!h)return null;let p=await h.queryPermission({mode:'readwrite'});if(p!=='granted'&&ask)p=await h.requestPermission({mode:'readwrite'});if(p!=='granted'){dg(key=='fh:mc'?'기억한 mc_settings.cfg':'기억한 Options.ini',false,'허용 필요 — 「다시 찾기」를 눌러 주세요');return null}await h.getFile();return h}catch(e){dg('기억한 파일',false,en(e));return null}}
async function seeNames(dir,re){try{let n=0,hit=[];for await(const[k]of dir.entries()){n++;if(re.test(k))hit.push(k)}return n+'개 중 '+(hit.length?hit.join(', '):'안 보임')}catch(e){return en(e)}}
let MCP=null;const dg=(t,ok,x)=>MC.diag.push([t,ok,x||'']);const en=e=>(e&&(e.name+': '+e.message))||'';
function mcLoad(force){const P=curP();if(!P)return Promise.resolve();if(MCP)return MCP;if(!force&&MC.pid==P.id&&(MC.cfg||MC.err))return Promise.resolve();
  const pr=(async()=>{await 0;MC.busy=true;MC.err='';MC.cfg=null;MC.ini=null;MC.h=null;MC.pid=P.id;MC.live=false;MC.where='';MC.iniWhere='';MC.diag=[];
  try{const st=PF.st,cur=st&&st.cur,live=!cur||cur.id==P.id;MC.live=live;
    dg('Electronic Arts 폴더',!!(st&&st.ea),st?(st.need?'허용 필요('+st.need+')':st.ea.name):'아직 안 읽음');
    dg('지금 게임 플레이',true,cur?(live?'이 플레이':(byId('play',cur.id)?'다른 플레이: '+pfLabel(byId('play',cur.id)):'앱에 없는 플레이(지운 플레이)')):'첫 준비 전');
    if(!st||st.need){MC.err=st&&st.need=='pick'?'플레이 탭 「게임 폴더」에서 「문서 › Electronic Arts」 폴더를 먼저 연결해 주세요.':'「Electronic Arts」 폴더를 읽으려면 허용이 필요해요. 아래 「폴더 허용」을 눌러 주세요.';MC.perm=1;return}MC.perm=0;
    /* Options.ini */
    try{let root=null;if(live){const R=await playRoot();root=R.h}else if(P.folder&&st.ea){try{root=await st.ea.getDirectoryHandle('The Sims 4 - '+P.folder)}catch(e){}}
      dg('게임 폴더',!!root,root?root.name:(live?'못 엶':'아직 없음'));
      let ih=live?await remembered('fh:ini',MC.ask):null;if(ih)dg('Options.ini (직접 고른 파일)',true);
      if(root&&!ih){try{ih=await root.getFileHandle('Options.ini')}catch(e){dg('Options.ini',false,en(e));if(live)dg('폴더 목록에 보이나',false,await seeNames(root,/\.ini$/i));throw e}}
      if(ih){const f=await ih.getFile();MC.iniH=ih;MC.iniTxt=await f.text();MC.iniM=f.lastModified;MC.ini=iniParse(MC.iniTxt);MC.iniOrig={...MC.ini};MC.iniWhere=(live?'The Sims 4':'The Sims 4 - '+P.folder)+'/Options.ini';dg('Options.ini',true)}}catch(e){MC.ini=null}
    if(live){const h=await liveCfg();if(!h){MC.err='Mods 폴더에서 mc_settings.cfg를 못 찾았어요. (MCCC가 깔려 있는지, 게임을 한 번 켰는지 확인해 주세요)';return}
      await readCfg(h,(st&&st.share?'smsm_공용/':'')+'Mods/…/mc_settings.cfg');MC.h=h;return}
    /* 쉬는 플레이 */
    const d=await playDir(P.id,false);let best=null,bf=null;
    if(d)for(const nm of['mc_settings.cfg','mc_settings.txt']){try{const h=await d.getFileHandle(nm),f=await h.getFile();if(!bf||f.lastModified>bf.lastModified){best=h;bf=f}}catch(e){}}
    if(best){await readCfg(best,'smsm_공용/플레이설정/…/'+best.name);MC.h=best.name.endsWith('.txt')?best:null;return}
    const tp=D.play.find(x=>x.vanilla&&x.id!=P.id);
    if(tp&&!(st.dirs||[]).includes(pfName(P))&&!(cur&&cur.id==tp.id)){const td=await playDir(tp.id,false);let tb=null,tf=null;
      if(td)for(const nm of['mc_settings.cfg','mc_settings.txt']){try{const h=await td.getFileHandle(nm),f=await h.getFile();if(!tf||f.lastModified>tf.lastModified){tb=h;tf=f}}catch(e){}}
      if(tb){await readCfg(tb,'');MC.h=null;MC.where=`아직 이 플레이만의 설정이 없어서 디폴트 플레이 「${pfLabel(tp)}」의 설정에서 시작해요. 저장하면 이 플레이 것으로 따로 보관돼요.`;return}}
    const h=await liveCfg();if(!h){MC.err='지금 게임의 MCCC 설정 파일을 못 찾아서 시작할 설정이 없어요.';return}
    await readCfg(h,'');MC.h=null;MC.where='아직 이 플레이만의 설정이 없어서 지금 게임 플레이의 설정에서 시작해요. 저장하면 이 플레이 것으로 따로 보관돼요.'}
  catch(e){MC.err='설정 파일을 못 읽었어요 ('+(e.name||'')+': '+e.message+')';dg('읽기',false,en(e))}
  finally{MC.busy=false;say('');try{ltSync()}catch(e){}try{if(pgSync())say('지금 게임 수명에 맞춰 임신 기간을 '+MC.cfg.Pregnancy_Duration+'일로 바꿨어요 — 「저장」을 눌러야 반영돼요')}catch(e){}}})();MCP=pr;pr.finally(()=>{if(MCP===pr)MCP=null});return pr}
async function readCfg(h,where){const f=await h.getFile();const t=await f.text();let j;
  try{j=JSON.parse(t.replace(/^﻿/,''))}catch(e){throw new Error('파일 내용이 JSON이 아니에요 — '+e.message)}
  MC.txt=t;MC.mtime=f.lastModified;MC.path=where;MC.cfg=j;MC.orig=JSON.parse(J(j))}
/* ---------- 수명 → smsm 나이 계산용 smsm_lifetime ----------
   MCCC 값이 0(게임 기본)인 연령은 게임 기본 날수(보통 1·5·7·14·21·28·42·14, 짧게 ½, 길게 ×4 — 2023 영아 업데이트 뒤 값) */
const GDEF={Baby:1,Infant:5,Toddler:7,Child:14,Teen:21,YoungAdult:28,Adult:42,Elder:14},SPD={0:['AgeSpanShort',.5],1:['AgeSpanNormal',1],2:['AgeSpanLong',4]};
const SMST={Baby:'baby',Infant:'infant',Toddler:'toddler',Child:'child',Teen:'teen',YoungAdult:'young_adult',Adult:'adult',Elder:'elder'};
const spdV=()=>{const v=OI.ini&&OI.ini.simssetagespeed!=null?OI.orig.simssetagespeed:MC.ini&&MC.ini.simssetagespeed;return v==null?'1':String(v)};   /* 게임 수명 속도 — 게임 설정(모든 플레이 공통)이 기준 */
function ltCalc(){if(!MC.cfg)return null;const sp=SPD[spdV()]||SPD[1],row=MC.cfg[sp[0]]||{},o={};
  STGO.forEach(s=>{const v=+row[s]||0;o[SMST[s]]=v>0?v:Math.max(1,Math.round(GDEF[s]*sp[1]))});o.ghost=null;return o}
async function ltSync(){const P=curP();if(!P||MC.pid!=P.id)return;const o=ltCalc();if(!o)return;const l=D.lifetime.find(x=>x.play==P.id);
  if(l&&Object.keys(o).every(k=>(l[k]??null)===(o[k]??null)))return;await put('lifetime',{id:l?l.id:nid(),play:P.id,...o});if(S.tab=='play'){const e=$('#ltl');if(e)e.innerHTML=ltLine(P)}}
G.ltLine=P=>{const l=D.lifetime.find(x=>x.play==P.id);if(!l)return'<span class=mut>수명: MCCC 설정을 읽으면 채워져요</span>';const sp={0:'짧게',1:'보통',2:'길게'}[spdV()]||'보통';
  return`<span class=mut>수명(날) · 게임 「${sp}」 + MCCC 기준 — </span>${STGO.map(s=>`${STG[s]} ${l[SMST[s]]??'-'}`).join(' · ')}`};
const ltLine=G.ltLine;
function iniParse(t){const o={};t.split(/\r?\n/).forEach(l=>{const x=l.match(/^\s*([^=\[\s][^=]*?)\s*=\s*(.*?)\s*$/);if(x)o[x[1]]=x[2]});return o}
function iniWrite(t,o){const nl=t.includes('\r\n')?'\r\n':'\n';const done=new Set();
  let r=t.split(/\r?\n/).map(l=>{const x=l.match(/^(\s*)([^=\[\s][^=]*?)(\s*=\s*)(.*?)\s*$/);if(x&&x[2] in o){done.add(x[2]);return x[1]+x[2]+x[3]+o[x[2]]}return l}).join(nl);
  for(const k in o)if(!done.has(k))r=r.replace(/(\[options\][^\n]*\n)/i,`$1${k} = ${o[k]}${nl}${nl}`);return r}
const changed=()=>MC.cfg?Object.keys(MC.cfg).filter(k=>J(MC.cfg[k])!==J(MC.orig[k])):[];
const iniChanged=()=>[];   /* 게임 설정(Options.ini)은 ④ 게임 설정 칸에서 따로 저장 */
const grpOf=k=>GROUPS.find(g=>g[2](k))[0];
/* ---------- 누구에게 영향? me 내 심 / npc NPC만 / all 모두 / game 게임 전체 / q 애매 ---------- */
const WHO={me:['내 심','플레이하는 심(가구)에만 영향'],npc:['NPC만','플레이하지 않는 심에게만 — 게임이 알아서 굴리는 이야기 진행'],all:['모두','내 심과 NPC 모두'],game:['게임 전체','심과 상관없는 게임·화면 설정'],q:['?','어느 쪽인지 확실하지 않음']};
const AUDX={npc:/^Pregnancy_((Cat|Dog|Horse)?AgePercentage|AllowAffairsPercent|AutoMarryPercent|AllowHomeless|Bypass\w+|DaysToRun|FlagGenderPreferencePercent|InsiminateGenders|LimitNS|NSAdopt\w+|OnlyNSPregnancy|(OppositeSex|SameSex)AdoptionPercent|SameSexPercentage|Pet(AgeToRun|AllowHomeless|PartnerAge|MaxHouseholdChildren)|MaxHouseholdChildren|RelationshipOnly|SameOccultOnly|SeedSimAges|TargetSimAges|Use(AttractionValues|FrameForGender|GenderPreference|SameAgeGroup|TraitsForPregnancy)|OccupancyType|AgeUpDaysLimit|EnforceFamily|Adoption(Ages|PercentMale)|RequireCASPregnancy)$|^Occult_(AbductionAllowNPC|Maximum\w+|VampireSkillOnAgeUp)$|^Dresser_(MultipleOutfit\w+|PercentMultipleOutfits|MaximumMultipleOutfits|PercentUseCustomSkinTone|SituationUseStandardOutfits|ReplaceSituationOutfits)$|^Career_(FillCareerInactiveOnly|LimitNS)$|^Club_(MonitorMembers|OpenMemberSlots|BypassPlayedHouseholds)$|^Cleaner_(CleanCulled|BypassFamilyGhosts)$|^Allow_NS_Deaths$|^Population_BypassCulling$/,
  me:/^Pregnancy_(PauseOnPlayableLabor|NameInactive\w+)$|^Bill_|^Population_BarNights$/,
  all:/^Decay_Ratio_|^(Friendship|Romance)_Difficulty|^Sim_Death_Only_On_Lot$|^Marriage_ManualRenameSpouses$|^Club_(MaximumClubCount|ClubMemberCount)$|^Occult_AgePercentage$/,
  game:/^Population_(MaxSimsInZone|NumAdjustLot|AllowNoClowns|ReaperStopStalking|RandomChallenge\w+)$|^Maximum_Household_Size$|^Dresser_(CustomItemsOnly|CopyPasteFacepaint)$|^Tuner_(ArchiveInteractions|MaximumArchive)$|^Cleaner_DetailLogging$|^Neighborhood_|^Teleport_|^Game_Time_Speed$|^Full_Edit_CAS$|^Skill_Cheats_Bypass$/,
  q:/^Cleaner_(CleanRelationships|CleanPetRelationships|LeaveRelationshipCount)$|^RelationshipCullingType$|^Adopt_/};
const AUDG={age:'all',preg:'all',woohoo:'all',marr:'npc',rel:'npc',pop:'npc',occ:'all',look:'all',dress:'all',tuner:'all',clean:'all',club:'npc',career:'all',money:'all',save:'game',cheat:'game',ui:'game',etc:'game'};
const AUDQ={Cleaner_CleanRelationships:'정리 대상을 고르는 값에 따라 내 심의 관계도 지워질 수 있어요.',Cleaner_CleanPetRelationships:'정리 대상을 고르는 값에 따라 달라요.',Cleaner_LeaveRelationshipCount:'관계 정리가 어느 심에게 적용되느냐에 따라 달라요.',RelationshipCullingType:'관계 정리는 주로 NPC 쪽이지만 내 심의 오래된 관계도 정리될 수 있어요.',Adopt_Neglected_Child:'방치된 아이가 내 가구 아이일 수도, NPC 가구 아이일 수도 있어요.',Adopt_No_Caregiver:'보호자가 모두 죽은 가구라면 내 가구에도 해당될 수 있어요.'};
const audOf=k=>{if(/^Show_|^Silence_|^Logging_/.test(k))return'game';for(const a of['q','npc','me','game','all'])if(AUDX[a].test(k))return a;return AUDG[grpOf(k)]||'q'};
const audB=k=>{const a=audOf(k);return`<span class="aud a-${a}" title="${E(WHO[a][1]+(AUDQ[k]?' — '+AUDQ[k]:''))}">${WHO[a][0]}</span>`};
const RACE={Alien:'외계인',Hybrid:'혼혈 외계인',Human:'사람',Vampire:'뱀파이어',Mermaid:'인어',Witch:'마법사',Werewolf:'늑대인간',Fairy:'요정'},WK={AF:'성인 여자',AM:'성인 남자',EF:'노년 여자',EM:'노년 남자',TF:'청소년 여자',TM:'청소년 남자',YAF:'청년 여자',YAM:'청년 남자'};
function auto(k){let x=k.match(/^Occult_CustomPregnancy([A-Z][a-z]+)([A-Z][a-z]+)$/);if(x)return[`아기 확률 — ${RACE[x[1]]||x[1]} + ${RACE[x[2]]||x[2]}`,'「초자연 아기 확률 직접 정하기」를 켜야 적용돼요.'];
  x=k.match(/^Appearance_DefaultWalkstyle_(\w+)$/);if(x)return[`기본 걸음걸이 — ${WK[x[1]]||x[1]}`,'비우면 심즈4 기본 걸음걸이. 이름은 MCCC 메뉴에서 고르는 걸 권해요.'];return null}
const lab=k=>(L[k]||auto(k)||[])[0]||k,dsc=k=>(L[k]||auto(k)||[])[1]||'',opt=k=>(L[k]||[])[2];

/* ---------- 칸 그리기 ---------- */
/* 켬/끔 = 제목 앞 스위치(켜면 체크) */
const sw=(path,v)=>`<label class=tg2 title="${v?'켬':'끔'}"><input type=checkbox data-mp="${E(path)}" ${v?'checked':''}><i></i></label>`;
/* 숫자 칸 중 고를 수 있는 것: 작은 범위는 숫자 버튼, -1·0 같은 특별한 값이 있으면 그 버튼 + 「직접」 */
const NUMC={Pregnancy_NSAdoptChildLimit:'아이가 {n}명보다 많으면 입양 안 함',Pregnancy_NSAdoptPetLimit:'반려동물이 {n}마리보다 많으면 입양 안 함',Population_MaximumHomeless:'최대 {n}가구',Population_MaximumHouseholdPets:'최대 {n}마리',Occult_MaximumAliens:'최대 {n}명',Occult_MaximumSpellcasters:'최대 {n}명',Population_RandomChallengeMaxNum:'{n}개'};
const NUMS={Population_RandomChallengeMaxNum:[[0,'끔']]};
function numSpec(k){const v=MC.cfg[k];if(typeof v!='number'||!Number.isInteger(v))return null;const d=dsc(k);
  let sp=NUMS[k]||[...d.matchAll(/(-?\d+)\s*=\s*([^,.]+?)(?=\s*(?:,|\.|$))/g)].map(x=>[+x[1],x[2].trim()]);
  if(sp.length)return{sp,c:NUMC[k]||'{n}'};
  const m=d.match(/(?:최대|1\s*~)\s*(\d+)/);if(m&&+m[1]<=10&&v>=1&&v<=+m[1])return{range:+m[1]};
  return null}
function numUI(k,v){const s=numSpec(k);if(!s)return null;const b=(n,l,on)=>`<button class="${on?'on':''}" data-a=mnum data-k="${E(k)}" data-n="${n}">${l}</button>`;
  if(s.range)return`<span class=mcc>${Array.from({length:s.range},(_,i)=>b(i+1,i+1,v==i+1)).join('')}</span>`;
  const cust=!s.sp.some(x=>x[0]==v),[a,z]=s.c.split('{n}');
  return`<span class=mcc>${s.sp.map(([n,l])=>b(n,E(l),v==n)).join('')}${b('c',E(NUMC[k]?s.c.replace('{n}','N'):'직접 입력'),cust)}</span>${cust?`<span class=mcv2>${E(a)}<input type=number class="mcn sm" data-mp="${E(k)}" value="${v}" min=1 step=1>${E(z)}</span>`:''}`}
function inp(path,v){const p=E(path);
  if(typeof v=='boolean')return sw(path,v);
  if(typeof v=='number')return`<input type=number class=mcn data-mp="${p}" value="${v}" step=any>`;
  return`<input class=mct data-mp="${p}" value="${E(v)}">`}
function codes(k,v){const o=opt(k);if(!o||typeof v!='string')return'';const cur=v.split(',').map(x=>x.trim()).filter(x=>x!=='');
  const lb=c=>{const x=o.o.find(y=>y[0]===c);return x?x[1]:c},shown=o.m?(cur.length?cur.map(lb).join(', '):'없음'):(o.o.some(y=>y[0]===v)?lb(v):(v===''?'없음':v));
  return`<span class=mcc>${o.o.map(([c,l])=>`<button class="${(o.m?cur.includes(c):v===c)?'on':''}" data-a=mcode data-k="${E(k)}" data-c="${E(c)}" data-m=${o.m}>${E(l)}</button>`).join('')}</span><span class=mcv title="고른 값">${E(shown)}</span>`}
function field(k){const v=MC.cfg[k],ch=J(v)!==J(MC.orig[k]);let body;
  if(/^AgeSpan/.test(k)&&isNumObj(v)){const ks=STGO.filter(s=>s in v).concat(Object.keys(v).filter(s=>!STGO.includes(s)));
    body=`<div class=mcrow>${ks.map(s=>`<label class=mcl><span>${STG[s]||s}</span>${inp(k+'.'+s,v[s])}</label>`).join('')}</div>`}
  else if(k=='Occult_OccultTypeAgeMultiplier'){body=`<table class=mctb><tr><th></th>${['어린이','청소년','청년','성인','노년'].map(x=>`<th>${x}</th>`).join('')}</tr>${Object.keys(v).map(t=>`<tr><th>${OCT[t]||t}</th>${v[t].map((n,i)=>`<td>${inp(k+'.'+t+'.'+i,n)}</td>`).join('')}</tr>`).join('')}</table>`}
  else if(k=='Occult_OccultTypeMaximumAge'){body=`<div class=mcrow>${Object.keys(v).map(t=>`<label class=mcl><span>${OCT[t]||t}</span><select data-mp="${k}.${t}">${[['0','정상 노화'],...AG.slice(3)].map(([c,l])=>`<option value="${c}" ${v[t]==c?'selected':''}>${l}</option>`).join('')}</select></label>`).join('')}</div>`}
  else if(/^Occult_CustomPregnancy/.test(k)&&typeof v=='string'){const a=v.split(',');body=`<div class=mcrow>${a.map((n,i)=>`<label class=mcl><span>${OCP[i]||i+1}</span><input type=number class=mcn data-mpc="${k}" data-i=${i} value="${n.trim()}"></label>`).join('')}</div><div class=mut style="font-size:11px">-1 = 해당 없음, 나머지는 그 종족 아기가 나올 확률(%). 남는 확률은 사람 아기.</div>`}
  else if(k=='Pregnancy_PercentWeights'){body=`<table class=mctb><tr><th>최대</th>${[1,2,3,4,5,6].map(n=>`<th>${n}명</th>`).join('')}</tr>${Object.keys(v).map(r=>`<tr><th>${r}명</th>${[0,1,2,3,4,5].map(i=>`<td>${i<v[r].length?inp(k+'.'+r+'.'+i,v[r][i]):''}</td>`).join('')}</tr>`).join('')}</table>`}
  else if(isNumObj(v)){body=`<div class=mcrow>${Object.keys(v).map(s=>`<label class=mcl><span>${({F:'여자',M:'남자'})[s]||STG[s]||s}</span>${inp(k+'.'+s,v[s])}</label>`).join('')}</div>`}
  else if(v&&typeof v=='object')body=`<textarea class=mcj data-mj="${E(k)}" rows=2>${E(JSON.stringify(v))}</textarea>`;
  else if(typeof v=='string'&&/^-?\d+(,-?\d+)+$/.test(v)&&!opt(k)){body=`<div class=mcrow>${v.split(',').map((n,i)=>`<input type=number class="mcn sm" data-mpc="${E(k)}" data-i=${i} value="${n}">`).join('')}</div>`}
  else if(typeof v=='boolean')body='';
  else if(opt(k)&&typeof v=='string')body=codes(k,v);
  else body=numUI(k,v)||inp(k,v);
  return`<div class="mcf${ch?' chg':''}${typeof v=='boolean'?' bool':''}" data-k="${E(k)}"><div class=mch>${typeof v=='boolean'?sw(k,v):''}<b>${E(lab(k))}</b>${audB(k)}${ch?`<button class=lk data-a=mcundo data-k="${E(k)}">되돌리기</button>`:''}</div>${dsc(k)||AUDQ[k]?`<div class=mcd>${E(dsc(k))}${AUDQ[k]?`<span class=audq> ? ${E(AUDQ[k])}</span>`:''}</div>`:''}${body?`<div class=mcb>${body}</div>`:''}</div>`}

/* ---------- 수명 한눈에 표 ---------- */
function ageTable(){const c=MC.cfg,cols=[['AgeSpanShort','짧게'],['AgeSpanNormal','보통'],['AgeSpanLong','길게']].filter(x=>c[x[0]]);if(!cols.length)return'';
  const cur={0:'짧게',1:'보통',2:'길게'}[spdV()];
  return`<div class=mcbox><div class=mcbh><b>사람 수명 (날)</b><span class=mut>빈칸·0 = 게임 기본값${cur?` · 게임 수명 설정은 지금 <b style="color:var(--ac)">${cur}</b>(게임 설정 기준)`:''}</span></div>
   <table class="mctb age"><tr><th></th>${cols.map(([k,l])=>`<th class="${l==cur?'cur':''}">${l}</th>`).join('')}</tr>
   ${STGO.map(s=>`<tr><th>${STG[s]}</th>${cols.map(([k,l])=>`<td class="${l==cur?'cur':''}${J(c[k][s])!==J(MC.orig[k][s])?' chg':''}">${s in c[k]?`<input type=number min=0 max=4000 class=mcn data-mp="${k}.${s}" value="${c[k][s]||''}" placeholder="기본">`:''}</td>`).join('')}</tr>`).join('')}</table>
   <div class=bar><span class=mut style="font-size:12px">한꺼번에:</span><button data-a=mcage data-k=n2all>보통 → 짧게·길게에 복사</button><button data-a=mcage data-k=x2>전부 ×2</button><button data-a=mcage data-k=h2>전부 ÷2</button><button data-a=mcage data-k=clr>전부 기본값으로</button></div>
   <div class=mut style="font-size:11.5px;margin-top:6px">· 「노년」은 노인으로 지내는 날수(죽을 때까지)예요. · MCCC는 게임 수명 설정(짧게·보통·길게)에 맞는 줄을 써요.</div></div>`}
const PETS=[['Cat','고양이'],['Dog','개'],['Horse','말']],PSTG={Child:'새끼',Adult:'성체',Elder:'노년'};
function petTable(){const c=MC.cfg,sp=[['Short','짧게'],['Normal','보통'],['Long','길게']],rows=[];
  PETS.forEach(([a,an])=>['Child','Adult','Elder'].forEach((s,i)=>{if(sp.some(([x])=>c['AgeSpan'+a+x]&&s in c['AgeSpan'+a+x]))rows.push([a,an,s,i])}));if(!rows.length)return'';
  const cur={0:'짧게',1:'보통',2:'길게'}[spdV()];
  return`<div class=mcbox><div class=mcbh><b>반려동물 수명 (날)</b><span class=mut>빈칸·0 = 게임 기본값</span></div>
   <table class="mctb age"><tr><th></th><th></th>${sp.map(([,l])=>`<th class="${l==cur?'cur':''}">${l}</th>`).join('')}</tr>
   ${rows.map(([a,an,s,i])=>`<tr class="${i==0?'pf':''}"><th>${i==0?an:''}</th><th>${PSTG[s]}</th>${sp.map(([x,l])=>{const k='AgeSpan'+a+x,o=c[k];return`<td class="${l==cur?'cur':''}${o&&J(o[s])!==J((MC.orig[k]||{})[s])?' chg':''}">${o&&s in o?`<input type=number min=0 max=4000 class=mcn data-mp="${k}.${s}" value="${o[s]||''}" placeholder="기본">`:''}</td>`}).join('')}</tr>`).join('')}</table>
   <div class=bar><span class=mut style="font-size:12px">한꺼번에:</span><button data-a=mcage data-k=p:n2all>보통 → 짧게·길게에 복사</button><button data-a=mcage data-k=p:x2>전부 ×2</button><button data-a=mcage data-k=p:h2>전부 ÷2</button><button data-a=mcage data-k=p:clr>전부 기본값으로</button></div></div>`}
/* ---------- 임신 기간: 게임 수명(짧게·보통·길게)마다 미리 정해 두면, 지금 수명에 맞는 값을 MCCC에 자동으로 (smsm_play.preg = {"0":일,"1":일,"2":일}) ---------- */
const pgSpd=()=>spdV();
function pgBox(){const P=curP(),pg=(P&&P.preg)||{},sp=pgSpd(),v=MC.cfg.Pregnancy_Duration,ch=J(v)!==J(MC.orig.Pregnancy_Duration);
  const cols=[['0','짧게'],['1','보통'],['2','길게']];
  return`<div class=mcbox id=pgbox><div class=mcbh><b>임신 기간</b><span class=mut>게임 수명마다 정해 두면 지금 수명에 맞춰 자동으로 바꿔요 · 비우면 자동으로 안 바꿈</span></div>
   <table class="mctb age"><tr><th></th>${cols.map(([k,l])=>`<th class="${k==sp?'cur':''}">${l}</th>`).join('')}</tr>
   <tr><th>임신 기간(일)</th>${cols.map(([k])=>`<td class="${k==sp?'cur':''}"><input type=number min=1 max=120 class=mcn data-pg=${k} value="${pg[k]??''}" placeholder="—"></td>`).join('')}</tr></table>
   <div id=pgst class="mut" style="font-size:12px;margin-top:6px">${pgSt()}</div></div>`}
G.pgBox=()=>MC.cfg&&'Pregnancy_Duration' in MC.cfg&&modOff('preg')!='q'?pgBox():'';
function pgSt(){const P=curP(),pg=(P&&P.preg)||{},sp=pgSpd(),v=MC.cfg.Pregnancy_Duration,ch=J(v)!==J(MC.orig.Pregnancy_Duration);return`게임 수명 「${({0:'짧게',1:'보통',2:'길게'})[sp]}」 · MCCC에 들어갈 값: <b style="color:var(--ink)">${v}일</b>${ch?` <span style="color:var(--sel)">(바뀜 — ③ MCCC 설정에서 「저장」을 눌러야 게임에 반영)</span>`:''}${pg[sp]==null?` · 지금 수명 칸이 비어 있어서 자동으로 안 바꿔요`:''}`}
function pgSync(){const P=curP();if(!P||MC.pid!=P.id||!MC.cfg||!('Pregnancy_Duration' in MC.cfg))return false;const w=P.preg&&P.preg[pgSpd()];
  if(w==null||+w===+MC.cfg.Pregnancy_Duration)return false;MC.cfg.Pregnancy_Duration=+w;return true}
G.pgSync=pgSync;
let PGT=null;document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.pg==null)return;const P=curP();if(!P)return;
  const pg={...(P.preg||{})},n=parseInt(t.value,10);if(t.value===''||isNaN(n))delete pg[t.dataset.pg];else pg[t.dataset.pg]=Math.max(1,Math.min(120,n));P.preg=pg;
  clearTimeout(PGT);PGT=setTimeout(async()=>{try{await put('play',{...P,preg:Object.keys(pg).length?pg:null})}catch(er){alert('임신 기간 저장 실패: '+er.message)}
    const was=MC.cfg.Pregnancy_Duration;pgSync();if(MC.cfg.Pregnancy_Duration!==was)touch('Pregnancy_Duration');const st=document.getElementById('pgst');if(st)st.innerHTML=pgSt()},600)});
function quick(){const c=MC.cfg;
  return`   <div class=mcbox><div class=mcbh><b>자주 쓰는 것</b></div>${['Headline_Effects_Enabled','Hover_Effects_Enabled','Use_Random_Aging','AgeStopHuman','Sims_Are_Immortal'].filter(k=>k in c).map(field).join('')}
   <div class=mut style="font-size:11.5px">· 플럼밥만 숨기는 건 Default.ini 자동 고침 파일이 계속 맡아요. 「머리 위 효과」를 끄면 말풍선까지 같이 숨겨져요.</div></div>${ageTable()}${petTable()}`}

/* ---------- 화면 ---------- */
const FOLD=new Set((()=>{try{return JSON.parse(localStorage.getItem('smsm:mcfold')||'[]')}catch(e){return[]}})());const saveFold=()=>{try{localStorage.setItem('smsm:mcfold',JSON.stringify([...FOLD]))}catch(e){}};
function renderMCTool(){const T=$('#mct');if(!T)return;if(MC.src&&MC.src!='me'){T.innerHTML='';T.hidden=true;return}T.hidden=false;T.innerHTML=`<input type=search id=mcq placeholder="설정 찾기" title="한국어·영어 이름·설명에서 찾아요" value="${E(MC.q)}"><select id=mcg><option value="">모든 묶음</option>${GROUPS.map(([k,l])=>`<option value=${k} ${MC.g==k?'selected':''}>${l}</option>`).join('')}</select>
  <select id=mca title="누구에게 영향이 가는 설정인지"><option value="">영향: 모두 보기</option>${Object.keys(WHO).map(a=>`<option value=${a} ${MC.a==a?'selected':''}>${WHO[a][0]}${a=='npc'?' (이야기 진행)':''}</option>`).join('')}</select><label class=mcchk><input type=checkbox id=mcchg ${MC.chg?'checked':''}> 바꾼 것만</label><span class=mut id=mccnt></span><span style="flex:1"></span><button data-a=mcfold data-k=all>모두 접기</button><button data-a=mcfold data-k=none>모두 펴기</button>`}
async function renderMC(){const C=$('#mcc');if(!C)return;const P=curP();if(MC.src&&MC.src!='me')return renderSrc();
  if(P&&MC.pid!=P.id||(!MC.cfg&&!MC.err)||MCP){if(P&&MC.pid!=P.id)MC.top=1;C.innerHTML='<div class=mcempty>MCCC 설정 파일을 읽는 중…</div>';await mcLoad();if(!$('#mcc'))return;renderMCDet();renderMCTool()}
  if(!MC.mst&&MC.cfg){await modState();if(!$('#mcc'))return}
  const C2=$('#mcc');if(!C2)return;
  if(!MC.cfg){C2.innerHTML=`<div class=mcempty><b>MCCC 설정</b><p>${E(MC.err||'설정 파일을 못 찾았어요.')}</p><div class=bar style="justify-content:center">${MC.perm?'<button class=pri data-a=mcreload>폴더 허용</button>':'<button data-a=mcreload>다시 찾기</button>'}</div></div>`;return}
  const q=MC.q.trim().toLowerCase(),chg=new Set(changed());
  const keys=Object.keys(MC.cfg).filter(k=>!HIDE(k)&&(!MC.g||grpOf(k)==MC.g)&&(!MC.chg||chg.has(k))&&(!MC.a||audOf(k)==MC.a)&&(!q||(k+' '+lab(k)+' '+dsc(k)).toLowerCase().includes(q)));
  const g=document.querySelector('.mcwrap')||document.scrollingElement,st=g.scrollTop;const cn=$('#mccnt');if(cn)cn.textContent=keys.length+'개';
  const showQuick=!q&&!MC.g&&!MC.chg&&!MC.a;
  const by={};keys.forEach(k=>{const gr=grpOf(k);(by[gr]=by[gr]||[]).push(k)});
  C2.innerHTML=`${MC.where&&!MC.path?`<div class=mcnote>${E(MC.where)}</div>`:''}<div class=mcp>${showQuick?quick():''}${GROUPS.filter(([k])=>by[k]).map(([gk,gl])=>{
     let ks=by[gk];if(gk=='age'&&showQuick)ks=ks.filter(k=>!/^AgeSpan(Short|Normal|Long|Cat|Dog|Horse)|^Use_Random_Aging$|^AgeStopHuman$|^Sims_Are_Immortal$/.test(k));
     if(gk=='preg')ks=ks.filter(k=>k!='Pregnancy_Duration');   /* 임신 기간은 ② 현재 플레이의 표로 */
     if(!ks.length)return'';const off=modOff(gk);
     if(off=='q'||off=='hide')return`<div class="mcgh off"><span class=fa>▸</span><span class=hl>${gl}</span><span class=mut>${off=='q'?`모듈 뺌 · ${MODF[gk]} → sscc_격리`:'숨김 · MCCC 본체에 들어 있어 파일로는 못 빼요'}</span><span style="flex:1"></span><button class=lk data-a=mcmod data-k=${gk} data-m=${off=='q'?'back':'show'}>${off=='q'?'다시 넣기':'다시 보이기'}</button></div>`;const pet=ks.filter(k=>/^AgeSpan(Cat|Dog|Horse)/.test(k)),rest=ks.filter(k=>!pet.includes(k)),fold=!q&&FOLD.has(gk);
     const mb=MODF[gk]&&off!='none'?`<button class=lk data-a=mcmod data-k=${gk} data-m=out title="${MODF[gk]} 파일을 Mods에서 sscc_격리로 옮겨요">모듈 빼기</button>`:CORE.has(gk)?`<button class=lk data-a=mcmod data-k=${gk} data-m=hide title="본체(mc_cmd_center)에 들어 있어 파일로는 못 빼요. 화면에서만 숨겨요">숨기기</button>`:'';
     return`<div class="mcgh${fold?' fold':''}" data-a=mcfold data-k=${gk}><span class=fa>${fold?'▸':'▾'}</span><span class=hl>${gl}</span><span class=mut>${ks.length}</span><span style="flex:1"></span>${mb}</div>${fold?'':rest.map(field).join('')+(pet.length?`<details class=mcpet ${MC.pet||q?'open':''}><summary>반려동물 수명 (${pet.length})</summary>${pet.map(field).join('')}</details>`:'')}`}).join('')||'<div class=empty>찾는 설정이 없어요</div>'}</div>`;
  if(MC.top){g.scrollTop=0;MC.top=0}}
/* ---------- MCCC 프리셋: 설정 통째 + 임신 기간 표 + 뺀 모듈 (smsm_mcpreset) ---------- */
const PRE=()=>(D.preset||[]).slice().sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||'')));
function presetBox(){const L=PRE(),pn=id=>{const p=D.play.find(x=>x.id==id);return p?pfLabel(p):''};
  return`<div class=dl style="margin-top:18px">MCCC 프리셋</div>
   <div class=bar style="margin:4px 0 6px"><button data-a=mcpsave ${MC.cfg?'':'disabled'}>지금 설정을 프리셋으로 저장</button></div>
   <div class=psl>${L.map(r=>`<div class=psr><div class=psn><b>${E(r.name)}</b><span class=mut>${new Date(r.updated_at||r.created_at).toLocaleDateString('ko-KR')}${pn(r.from_play)?' · '+E(pn(r.from_play))+'에서':''}${r.mods&&r.mods.length?' · 모듈 뺌 '+r.mods.length:''}${r.preg&&Object.keys(r.preg).length?' · 임신 기간 표':''}</span></div>
     <div class=psb><button data-a=mcpload data-k="${r.id}" ${MC.cfg?'':'disabled'}>불러오기</button><button data-a=mcpover data-k="${r.id}" title="이 프리셋을 지금 설정으로 바꾸기" ${MC.cfg?'':'disabled'}>업데이트</button><button data-a=mcpren data-k="${r.id}" title="이름 바꾸기">✎</button><button data-a=mcpdel data-k="${r.id}" title="지우기">×</button></div></div>`).join('')||'<div class=mut style="font-size:12px">아직 없어요. 마음에 드는 설정을 만든 뒤 저장해 두면 다른 플레이에서 불러올 수 있어요.</div>'}</div>`}
async function presetSnap(){await modState();const P=curP();return{cfg:JSON.parse(J(MC.cfg)),preg:(P&&P.preg&&Object.keys(P.preg).length)?P.preg:null,mods:Object.keys(MODF).filter(k=>modOff(k)=='q'),from_play:P?P.id:null,updated_at:new Date().toISOString()}}
async function presetAct(a,id){const r=id&&(D.preset||[]).find(x=>x.id==id);
  if(a=='mcpsave'){const n=(prompt('프리셋 이름 (예: 느긋한 플레이)')||'').trim();if(!n)return;
    if((D.preset||[]).some(x=>x.name==n)&&!confirm(`「${n}」 프리셋이 이미 있어요. 하나 더 만들까요?`))return;
    await put('preset',{id:nid(),name:n,...(await presetSnap())});say(`프리셋 「${n}」을 저장했어요`);return renderMCDet()}
  if(!r)return;
  if(a=='mcpren'){const n=(prompt('새 이름',r.name)||'').trim();if(!n||n==r.name)return;await put('preset',{...r,name:n});return renderMCDet()}
  if(a=='mcpdel'){if(!confirm(`프리셋 「${r.name}」을 지울까요? (플레이 설정은 그대로예요)`))return;await rest(`smsm_mcpreset?id=eq.${r.id}`,{method:'DELETE'});D.preset=D.preset.filter(x=>x.id!=r.id);if(MC.src=='r:'+r.id)MC.src='me';return rerender()}
  if(a=='mcpover'){if(!confirm(`프리셋 「${r.name}」을 업데이트할까요?\n\n지금 이 플레이(${pfLabel(curP())})의 설정으로 프리셋 내용을 바꿔요.\n· 바뀌는 것: MCCC 설정 · 임신 기간 표 · 뺀 모듈 목록\n· 프리셋에 들어 있던 예전 값은 없어지고 되돌릴 수 없어요.\n· 이 플레이의 게임 설정은 아무것도 안 바뀌어요.`))return;delete MC.oth['r:'+r.id];await put('preset',{...r,...(await presetSnap())});say(`프리셋 「${r.name}」을 업데이트했어요`);return renderMCDet()}
  if(a=='mcpload'){const P=curP();if(!P||P.id!=MC.pid)return alert('플레이가 바뀌었어요. 다시 읽어 주세요.');await modState();
    const mv=Object.keys(MODF).filter(k=>modOff(k)!='none'&&((r.mods||[]).includes(k))!==(modOff(k)=='q'));
    if(!confirm(`프리셋 「${r.name}」을 이 플레이(${pfLabel(P)})에 불러올까요?\n\n· MCCC 설정을 통째로 바꿔요 — 바뀐 칸은 노랗게 보이고, 오른쪽 「저장」을 눌러야 게임에 들어가요.\n· 임신 기간 표도 프리셋 것으로 바꿔요.${mv.length?`\n· 모듈 ${mv.length}개를 지금 바로 ${mv.map(k=>((r.mods||[]).includes(k)?'빼기':'넣기')+'('+MODF[k]+')').join(', ')} — 모듈은 모든 플레이가 같이 쓰는 Mods 폴더라 다른 플레이에도 똑같이 적용돼요. 게임을 끈 상태에서 해 주세요.`:''}`))return;
    for(const k in r.cfg)if(!HIDE(k))MC.cfg[k]=JSON.parse(J(r.cfg[k]));MC.src='me';
    P.preg=r.preg||null;try{await put('play',{...P,preg:P.preg})}catch(e){}pgSync();
    for(const k of mv)await modMove(k,(r.mods||[]).includes(k));
    rerender();say(`프리셋 「${r.name}」을 불러왔어요 — 「저장」을 눌러야 게임에 반영돼요`)}}
/* ③ 오른쪽 위: 어떤 설정을 볼지(이 플레이·다른 플레이·프리셋) + 저장 줄 */
function srcName(src){if(src=='me')return'이 플레이';if(src.startsWith('p:')){const p=D.play.find(x=>x.id==src.slice(2));return p?pfLabel(p):'(지운 플레이)'}const r=(D.preset||[]).find(x=>x.id==src.slice(2));return r?r.name:'(지운 프리셋)'}
function renderMCDet(){const d=$('#mcd');if(!d)return;const P=curP(),ch=changed(),src=MC.src||'me',r=src.startsWith('r:')&&(D.preset||[]).find(x=>x.id==src.slice(2));
  const chip=(k,l,t)=>`<button class="${src==k?'on':''}" data-a=mcsrc data-k="${E(k)}"${t?` title="${E(t)}"`:''}>${E(l)}</button>`;
  const others=D.play.filter(x=>!P||x.id!=P.id),pres=PRE();
  let h=`<div class=mcsrc><span class=sl2>보기</span>${chip('me','이 플레이'+(ch.length?` · 바꾼 것 ${ch.length}`:''))}
   ${others.length?`<span class=sl2>다른 플레이</span>${others.map(x=>chip('p:'+x.id,pfLabel(x))).join('')}`:''}
   <span class=sl2>프리셋</span>${pres.map(x=>chip('r:'+x.id,(x.is_default?'★ ':'')+x.name,x.is_default?'새 플레이를 만들면 이 설정으로 시작해요':'')).join('')}<button class=lk data-a=mcpsave ${MC.cfg?'':'disabled'} title="이 플레이의 지금 설정(저장 안 한 것 포함)을 이름 붙여 보관">＋ 지금 설정을 프리셋으로</button></div>`;
  if(src=='me'){
    h+=`<div class=mcsv><span class="mut mcpath">${MC.cfg?(MC.path?E(MC.path)+' · '+new Date(MC.mtime).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'아직 이 플레이만의 설정 파일이 없어요'):'설정 파일을 못 찾았어요'}</span><span style="flex:1"></span>
     ${ch.length?`<details class=mcchl><summary>바꾼 것 ${ch.length}개</summary><div class=lg2>${ch.map(k=>`<div><b>${E(lab(k))}</b><br>${diffTxt(k)}</div>`).join('')}</div></details>`:''}
     <button data-a=mcrevert ${ch.length?'':'disabled'}>취소</button><button class=pri data-a=mcsave ${ch.length?'':'disabled'}>저장</button><button class=rl data-a=mcreload title="파일 다시 읽기 (게임에서 바꾼 걸 바로 보고 싶을 때)">↻</button></div>
     <div class=mcsay><span id=mcsay></span>${MC.cfg?`<span class=mut>${MC.live?'게임에 들어 있는 플레이라 Mods 안 설정 파일을 바로 고쳐요. <b>게임을 끈 상태에서</b> 저장하세요.':'쉬고 있는 플레이라 보관함에 저장하고, 이 플레이로 전환할 때 게임에 들어가요.'}</span>`:''}</div>
     ${(!MC.cfg||(MC.live&&!MC.ini))&&MC.diag&&MC.diag.length?`<div class=mcdg><b>확인한 순서</b>${MC.diag.map(([t,ok,x])=>`<div><span class="${ok?'ok':'ng'}">${ok?'✓':'✗'}</span> ${E(t)}${x?` <span class=mut>${E(x)}</span>`:''}</div>`).join('')}<div class=bar style="margin:6px 0 0"><button data-a=mcreload>다시 찾기</button>${MC.live&&!MC.cfg?'<button data-a=mcpick>mc_settings.cfg 직접 고르기</button>':''}</div></div>`:''}`}
  else{const o=MC.oth[src];
    h+=`<div class=mcsv><b>${E(srcName(src))}</b><span class=mut>${o&&o.cfg?` · 이 플레이와 다른 칸 ${MC.srcN??'…'}개 · 보기만 해요`:''}</span><span style="flex:1"></span>
     ${r?`<button data-a=mcpdef data-k="${r.id}" title="새 플레이를 만들면 이 프리셋으로 시작">${r.is_default?'★ 기본 해제':'☆ 새 플레이 기본으로'}</button><button data-a=mcpren data-k="${r.id}" title="이름 바꾸기">✎</button><button data-a=mcpover data-k="${r.id}" title="이 프리셋을 이 플레이의 지금 설정으로 바꾸기" ${MC.cfg?'':'disabled'}>지금 설정으로 업데이트</button><button class=danger data-a=mcpdel data-k="${r.id}" title="지우기">×</button>`:''}
     <button class=pri data-a=mcpimp data-k="${E(src)}" ${o&&o.cfg&&MC.cfg&&MC.srcN?'':'disabled'}>이 플레이로 가져오기</button></div><div class=mcsay><span id=mcsay></span></div>`}
  d.innerHTML=h;if(G.pbRefresh)pbRefresh()}
/* 다른 플레이·프리셋의 설정 읽기 */
async function srcCfg(src){if(MC.oth[src])return MC.oth[src];let o={};
  try{if(src.startsWith('r:')){const r=(D.preset||[]).find(x=>x.id==src.slice(2));o=r?{cfg:r.cfg}:{err:'지운 프리셋이에요'}}
    else{const pid=src.slice(2),st=PF.st;
      if(st&&st.cur&&st.cur.id==pid){const h=await liveCfg();if(!h)throw new Error('지금 게임의 mc_settings.cfg를 못 찾았어요');o={cfg:JSON.parse((await(await h.getFile()).text()).replace(/^﻿/,''))}}
      else{const d=await playDir(pid,false);let bf=null;if(d)for(const nm of['mc_settings.cfg','mc_settings.txt']){try{const f=await(await d.getFileHandle(nm)).getFile();if(!bf||f.lastModified>bf.lastModified)bf=f}catch(e){}}
        o=bf?{cfg:JSON.parse((await bf.text()).replace(/^﻿/,''))}:{err:'이 플레이는 아직 따로 보관한 MCCC 설정이 없어요. (그 플레이로 전환하거나 그 플레이에서 저장하면 생겨요)'}}}}
  catch(e){o={err:'설정을 못 읽었어요 — '+e.message}}
  MC.oth[src]=o;return o}
const fmtV=(k,v)=>{const o=opt(k);if(o&&typeof v=='string'){const lb=c=>{const x=o.o.find(y=>y[0]===c);return x?x[1]:c};return o.m?(v?v.split(',').map(x=>lb(x.trim())).join(', '):'없음'):lb(v)||'없음'}
  if(isNumObj(v))return Object.keys(v).map(s=>`${STG[s]||({F:'여자',M:'남자'})[s]||s} ${/^AgeSpan/.test(k)&&!v[s]?'기본':v[s]}`).join(' · ');return short(v)};
async function renderSrc(){const C=$('#mcc');if(!C)return;renderMCTool();const src=MC.src;C.innerHTML='<div class=mcempty>읽는 중…</div>';MC.srcN=null;renderMCDet();
  if(!MC.cfg)await mcLoad();const o=await srcCfg(src);if(MC.src!==src||!$('#mcc'))return;
  if(!MC.cfg){C.innerHTML=`<div class=mcempty>이 플레이의 MCCC 설정을 먼저 읽어야 비교할 수 있어요.</div>`;return}
  if(o.err||!o.cfg){C.innerHTML=`<div class=mcempty>${E(o.err||'설정이 없어요')}</div>`;MC.srcN=0;return renderMCDet()}
  const ks=Object.keys(o.cfg).filter(k=>!HIDE(k)&&k in MC.cfg&&J(o.cfg[k])!==J(MC.cfg[k]));MC.srcN=ks.length;const by={};ks.forEach(k=>{const g=grpOf(k);(by[g]=by[g]||[]).push(k)});
  C.innerHTML=`<div class=mcp>${ks.length?GROUPS.filter(([g])=>by[g]).map(([g,gl])=>`<div class=mcgh><span class=hl>${gl}</span><span class=mut>${by[g].length}</span></div>${by[g].map(k=>`<div class=mcf><div class=mch><b>${E(lab(k))}</b>${audB(k)}</div><div class=mcdf><span class=mut>이 플레이</span> ${E(fmtV(k,MC.cfg[k]))} <span class=mut>→</span> <b>${E(fmtV(k,o.cfg[k]))}</b></div></div>`).join('')}`).join(''):'<div class=mcempty>이 플레이 설정과 똑같아요.</div>'}</div>`;renderMCDet()}
/* 새 플레이: ★ 기본 프리셋을 그 플레이 보관함에 넣어 둠(전환하면 게임에 들어감) */
G.mcDefault=async P=>{const r=(D.preset||[]).find(x=>x.is_default);if(!r||!r.cfg)return'';const d=await playDir(P.id,true);if(!d)return'';
  const w=await(await d.getFileHandle('mc_settings.txt',{create:true})).createWritable();await w.write(JSON.stringify(r.cfg,null,4).replace(/\n/g,'\r\n'));await w.close();
  if(r.preg&&Object.keys(r.preg).length)await put('play',{...P,preg:r.preg});return r.name};
const short=v=>{const s=typeof v=='object'?JSON.stringify(v):String(v);return s===''?'(비움)':v===true?'켬':v===false?'끔':s.length>60?s.slice(0,60)+'…':s};
function diffTxt(k){const a=MC.orig[k],b=MC.cfg[k];
  if(isNumObj(a)&&isNumObj(b))return Object.keys(b).filter(s=>a[s]!==b[s]).map(s=>`${STG[s]||({F:'여자',M:'남자'})[s]||s} ${/^AgeSpan/.test(k)&&!a[s]?'기본':a[s]} → ${/^AgeSpan/.test(k)&&!b[s]?'기본':b[s]}`).join(', ');
  return`<span class=mut>${E(short(a))}</span> → ${E(short(b))}`}
function renderSideN(){}

/* ---------- 값 바꾸기 ---------- */
function setPath(path,val){const a=path.split('.'),k=a.shift();if(!a.length){MC.cfg[k]=val;return k}let o=MC.cfg[k];while(a.length>1)o=o[a.shift()];const last=a[0];o[Array.isArray(o)?+last:last]=val;return k}
function getPath(path){const a=path.split('.');let o=MC.cfg;for(const p of a)o=o[Array.isArray(o)?+p:p];return o}
function touch(k){const f=document.querySelector(`.mcf[data-k="${CSS.escape(k)}"]`);const ch=J(MC.cfg[k])!==J(MC.orig[k]);
  if(f){f.classList.toggle('chg',ch);const h=f.querySelector('.mch');const u=h.querySelector('[data-a=mcundo]');if(ch&&!u)h.insertAdjacentHTML('beforeend',`<button class=lk data-a=mcundo data-k="${E(k)}">되돌리기</button>`);if(!ch&&u)u.remove()}
  renderMCDet();renderSideN()}
function onInput(e){const t=e.target;if(!t.closest||!t.closest('.mcwrap'))return;
  if(t.dataset.mp){const old=getPath(t.dataset.mp);let v;
    if(t.type=='checkbox'){v=t.checked;const l=t.closest('.tg2');if(l)l.title=v?'켬':'끔'}
    else if(t.type=='number'){if(t.value===''&&/^AgeSpan/.test(t.dataset.mp))v=0;else{v=parseFloat(t.value);if(isNaN(v))return}}
    else v=typeof old=='number'?parseFloat(t.value):t.value;
    const k=setPath(t.dataset.mp,v);if(t.closest('td'))t.closest('td').classList.toggle('chg',J(getPath(t.dataset.mp))!==J(pathOrig(t.dataset.mp)));
    if(t.classList.contains('mct')){const cc=t.parentElement.querySelector('.mcc');if(cc)cc.outerHTML=codes(k,MC.cfg[k])}
    return touch(k)}
  if(t.dataset.mpc){const k=t.dataset.mpc,a=String(MC.cfg[k]).split(',');a[+t.dataset.i]=t.value===''?'0':String(parseFloat(t.value));MC.cfg[k]=a.join(',');return touch(k)}
  if(t.dataset.mj){try{MC.cfg[t.dataset.mj]=JSON.parse(t.value);t.style.outlineColor='';touch(t.dataset.mj)}catch(x){t.style.outline='1px solid var(--bad)'}return}
  if(t.dataset.ini){MC.ini[t.dataset.ini]=t.dataset.ini=='modsdisabled'?(t.checked?'0':'1'):(t.checked?'1':'0');renderMCDet();renderSideN()}}
function pathOrig(path){const a=path.split('.');let o=MC.orig;for(const p of a)o=o==null?o:o[Array.isArray(o)?+p:p];return o}
document.addEventListener('input',onInput);document.addEventListener('change',e=>{if(e.target.tagName=='SELECT'&&e.target.dataset.mp)onInput(e);
  if(e.target.id=='mcg'){MC.g=e.target.value;MC.top=1;renderMC()}if(e.target.id=='mca'){MC.a=e.target.value;MC.top=1;renderMC()}if(e.target.id=='mcchg'){MC.chg=e.target.checked;MC.top=1;renderMC()}});
let QT=null;document.addEventListener('input',e=>{if(e.target.id=='mcq'){MC.q=e.target.value;clearTimeout(QT);QT=setTimeout(()=>{MC.top=1;renderMC()},180)}});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('mcpet'))MC.pet=e.target.open},true);

async function onClick(a,b){const k=b.dataset.k;
  switch(a){
  case'mcode':{const o=opt(k),c=b.dataset.c;let v=MC.cfg[k];
    if(b.dataset.m=='1'){let cur=v.split(',').map(x=>x.trim()).filter(x=>x!=='');
      if(c=='0')cur=cur.includes('0')?[]:['0'];else{cur=cur.filter(x=>x!='0');cur=cur.includes(c)?cur.filter(x=>x!=c):[...cur,c]}
      cur=o.o.map(x=>x[0]).filter(x=>cur.includes(x)).concat(cur.filter(x=>!o.o.some(y=>y[0]==x)));v=cur.length?cur.join(','):(o.o.some(x=>x[0]=='0')?'0':'')}
    else v=c;MC.cfg[k]=v;const f=b.closest('.mcf');f.outerHTML=field(k);return touch(k)}
  case'mcundo':MC.cfg[k]=JSON.parse(J(MC.orig[k]));return rerender();
  case'mnum':{const n=b.dataset.n,s=numSpec(k)||{};MC.cfg[k]=n=='c'?(s.sp&&!s.sp.some(x=>x[0]==1)?1:Math.max(1,...(s.sp||[]).map(x=>x[0]+1))):+n;const f=b.closest('.mcf');f.outerHTML=field(k);touch(k);
    if(n=='c'){const i=document.querySelector(`.mcf[data-k="${CSS.escape(k)}"] .mcv2 input`);if(i){i.focus();i.select()}}return}
  case'mcmod':{const m=b.dataset.m,gl=(GROUPS.find(g=>g[0]==k)||[])[1];
    if(m=='hide'){MHIDE.add(k);saveMH();return renderMC()}if(m=='show'){MHIDE.delete(k);saveMH();return renderMC()}
    if(!confirm(m=='out'?`「${gl}」 모듈(${MODF[k]})을 Mods에서 빼서 sscc_격리로 옮길까요?\n\n· 게임을 끈 상태에서 해 주세요.\n· 설정 값은 mc_settings.cfg에 그대로 남아요.\n· 언제든 「다시 넣기」로 되돌릴 수 있어요.`:`「${gl}」 모듈(${MODF[k]})을 Mods로 다시 넣을까요? (게임을 끈 상태에서)`))return;
    b.disabled=true;b.textContent='옮기는 중…';await modMove(k,m=='out');return renderMC()}
  case'mcfold':{if(k=='all')GROUPS.forEach(([g])=>FOLD.add(g));else if(k=='none')FOLD.clear();else FOLD.has(k)?FOLD.delete(k):FOLD.add(k);saveFold();return renderMC()}
  case'mcage':{const c=MC.cfg,pet=k.startsWith('p:'),op=pet?k.slice(2):k,
      sets=pet?PETS.map(([a])=>['AgeSpan'+a+'Short','AgeSpan'+a+'Normal','AgeSpan'+a+'Long']):[['AgeSpanShort','AgeSpanNormal','AgeSpanLong']];
    const K=sets.flat().filter(x=>c[x]);
    if(op=='n2all'){for(const [sh,no,lo] of sets)for(const x of [sh,lo])if(c[x]&&c[no])for(const s in c[x])c[x][s]=c[no][s]}
    else if(op=='clr'){for(const x of K)for(const s in c[x])c[x][s]=0}
    else{const f=op=='x2'?2:.5,n=K.some(x=>Object.values(c[x]).some(v=>v>0));if(!n)return alert('먼저 날수를 넣어 주세요. (전부 기본값이면 배수를 곱할 수 없어요)');for(const x of K)for(const s in c[x])c[x][s]=Math.min(4000,Math.round(c[x][s]*f))}
    return rerender()}
  case'mcmodson':MC.ini.modsdisabled='0';MC.ini.scriptmodsenabled='1';return rerender();
  case'mcrevert':if(!confirm('바꾼 것을 모두 취소할까요?'))return;MC.cfg=JSON.parse(J(MC.orig));if(MC.ini)MC.ini={...MC.iniOrig};return rerender();
  case'mcreload':if((changed().length||iniChanged().length)&&!confirm('저장 안 한 변경이 사라져요. 다시 읽을까요?'))return;{const C=$('#mcc');if(C)C.innerHTML='<div class=mcempty>MCCC 설정 파일을 읽는 중…</div>'}await pfLoad(true);MC.ask=1;await mcLoad(1);MC.ask=0;if(typeof render=='function')render();return rerender();
  case'mcpick':case'mcpicki':{if(!window.showOpenFilePicker)return alert('이 브라우저에서는 파일을 고를 수 없어요.');const ini=a=='mcpicki',st=PF.st;let sd='documents';
    try{if(ini){const R=await playRoot();if(R.h)sd=R.h}else if(st&&st.share)sd=await st.share.getDirectoryHandle('Mods')}catch(e){}
    let h;try{[h]=await showOpenFilePicker({startIn:sd,multiple:false})}catch(e){if(e.name!=='AbortError')alert('파일을 고르지 못했어요: '+e.message);return}
    if(ini&&!/\.ini$/i.test(h.name))return alert(`고른 파일이 「${h.name}」이에요. The Sims 4 폴더의 Options.ini를 골라 주세요.`);
    if(!ini&&!/^mc_settings\.cfg$/i.test(h.name)&&!confirm(`고른 파일이 「${h.name}」이에요. 이 파일을 MCCC 설정으로 쓸까요?`))return;
    if(await h.requestPermission({mode:'readwrite'})!=='granted')return alert('파일을 고칠 허용이 필요해요.');
    await eaIdb('put',ini?'fh:ini':'fh:mc',h);MC.pid=null;await mcLoad(1);if(typeof render=='function')render();return rerender()}
  case'mcsrc':MC.src=k;if(k=='me'){MC.oth={}}MC.top=1;return rerender();
  case'mcpimp':{if(k.startsWith('r:'))return presetAct('mcpload',k.slice(2));const o=MC.oth[k];if(!o||!o.cfg||!MC.cfg)return;
    if(!confirm(`「${srcName(k)}」의 MCCC 설정을 이 플레이로 가져올까요?\n\n다른 칸 ${MC.srcN}개를 바꿔 두고(노란 표시) 「이 플레이」로 돌아가요. 「저장」을 눌러야 반영돼요.`))return;
    for(const x in o.cfg)if(!HIDE(x)&&x in MC.cfg)MC.cfg[x]=JSON.parse(J(o.cfg[x]));MC.src='me';rerender();return say(`「${srcName(k)}」 설정을 가져왔어요 — 「저장」을 눌러야 반영돼요`)}
  case'mcpdef':{const r=(D.preset||[]).find(x=>x.id==k);if(!r)return;const on=!r.is_default;for(const x of D.preset)if(x.is_default&&x.id!=r.id)await put('preset',{...x,is_default:false});await put('preset',{...r,is_default:on});return renderMCDet()}
  case'mcsave':return mcSave()
  case'mcpsave':case'mcpload':case'mcpover':case'mcpren':case'mcpdel':return presetAct(a,k)}}
function rerender(){renderMCTool();renderMC();renderMCDet()}
async function backup(name,txt){const d=await playDir(MC.pid,true);if(!d)return;try{await d.getFileHandle(name);return}catch(e){}const w=await (await d.getFileHandle(name,{create:true})).createWritable();await w.write(txt);await w.close()}
async function mcSave(){const ch=changed(),ic=iniChanged();if(!ch.length&&!ic.length)return;const P=curP();if(!P||P.id!=MC.pid)return alert('플레이가 바뀌었어요. 다시 읽어 주세요.');
  try{if(ch.length){let txt=JSON.stringify(MC.cfg,null,4);if(MC.txt.includes('\r\n'))txt=txt.replace(/\n/g,'\r\n');if(/\r?\n$/.test(MC.txt))txt+=MC.txt.includes('\r\n')?'\r\n':'\n';
      let h=MC.h;
      if(MC.live){if(await h.queryPermission({mode:'readwrite'})!=='granted'&&await h.requestPermission({mode:'readwrite'})!=='granted')return alert('설정 파일을 고칠 권한이 필요해요.');
        const f=await h.getFile();if(f.lastModified!==MC.mtime&&!confirm('그사이 MCCC 설정 파일이 바뀌었어요(게임이 켜져 있었나요?).\n지금 내용으로 덮어쓸까요? 「취소」를 누르면 저장하지 않아요.'))return;
        await backup('mc_settings_원본.txt',MC.txt)}
      else{const d=await playDir(P.id,true);if(!d)return alert('「smsm_공용」 폴더가 없어요. 플레이 탭에서 첫 준비를 먼저 해 주세요.');h=await d.getFileHandle('mc_settings.txt',{create:true});MC.h=h}
      const w=await h.createWritable();await w.write(txt);await w.close();
      MC.txt=txt;MC.mtime=(await h.getFile()).lastModified;MC.orig=JSON.parse(txt);if(!MC.path)MC.path='smsm_공용/플레이설정/…/mc_settings.txt';MC.where=''}
    if(ic.length){const h=MC.iniH;await backup('Options_원본.txt',MC.iniTxt);const o={};ic.forEach(k=>o[k]=MC.ini[k]);
      const txt=iniWrite(MC.iniTxt,o);const w=await h.createWritable();await w.write(txt);await w.close();MC.iniTxt=txt;MC.iniOrig={...MC.ini}}
    await ltSync();say(`저장했어요 (MCCC ${ch.length}개${ic.length?' · 게임 설정':''})`);rerender();say(`저장했어요 (MCCC ${ch.length}개${ic.length?' · 게임 설정':''})`)}
  catch(e){alert('저장하지 못했어요: '+e.message)}}

/* ---------- ④ 게임 설정(Options.ini) — 모든 플레이 공통(사용자 결정 A, 12-09) ----------
   지금 게임 폴더(The Sims 4)의 Options.ini를 고치고, smsm_공용/게임설정.txt에 같은 값을 적어 두면
   전환 도우미가 다른 플레이 폴더로 바꿀 때 그 값으로 맞춰 줌 */
const OI={ini:null,orig:null,txt:'',h:null,m:0,err:'',busy:false};
const GOPT=[['나이·수명',[['simssetagespeed','수명 길이','s',[['0','짧게'],['1','보통'],['2','길게']],'플레이마다 다른 날수는 ③ MCCC 설정의 수명 표에서 정해요.'],['simssetagingenabled','플레이하는 가구 나이 먹기','b'],['autoageunplayed','플레이 안 하는 심 나이 먹기','b']]],
  ['동네',[['storyprogressioneffects','동네 이야기 진행','b','NPC가 스스로 결혼·이사·직업을 바꿔요.']]],
  ['생활',[['lifestyleseffects','라이프스타일','b'],['selfdiscovery','성격 발견','b','지내면서 새 특성을 발견해요.'],['luckenabled','운','b'],['ailmentsenabled','질환','b'],['acne','여드름','b'],['whimsystem','바람(소원)','b'],['ecofootprintgameplay','생태 발자국','b'],['autonomydisabledforactivesim','조종 중인 심 자율 행동 끄기','b']]],
  ['날씨',[['temperatureeffects','온도 효과','b'],['icyconditions','빙판길','b'],['thundersnowstorms','뇌우·눈보라','b']]],
  ['모드',[['modsdisabled','사용자 지정 콘텐츠·모드 허용','n','게임 업데이트 뒤 꺼지면 여기서 켜세요.'],['scriptmodsenabled','스크립트 모드 허용','b'],['showmodliststartup','시작할 때 모드 목록 보이기','b']]]];
const OIK=new Set(GOPT.flatMap(g=>g[1].map(x=>x[0]))),OIVOL=new Set(['numboots','lastdevice']);
const oiChanged=()=>OI.ini?Object.keys(OI.ini).filter(k=>OI.ini[k]!==OI.orig[k]):[];
async function shareDir(){const st=PF.st;return st&&st.share||null}
async function oiLoad(force){if(OI.p)return OI.p;if(OI.ini&&!force)return;
  const pr=(async()=>{await 0;OI.busy=true;OI.err='';try{const st=PF.st;if(!st||st.need||!st.ea){OI.err='「문서 › Electronic Arts」 폴더 허용이 필요해요.';OI.perm=1;return}OI.perm=0;
    let h=await remembered('fh:ini',OI.ask);if(!h){const root=await st.ea.getDirectoryHandle('The Sims 4');h=await root.getFileHandle('Options.ini')}
    const f=await h.getFile();OI.h=h;OI.txt=await f.text();OI.m=f.lastModified;OI.ini=iniParse(OI.txt);OI.orig={...OI.ini};try{await ltSync()}catch(e){}
    try{const sh=await shareDir();if(sh){let has=true;try{await sh.getFileHandle('게임설정.txt')}catch(e){has=false}if(!has)await oiMaster()}}catch(e){}
    await oiAux()}
   catch(e){OI.ini=null;OI.err='게임 폴더의 Options.ini를 못 읽었어요 ('+(e.name||'')+': '+e.message+')'}finally{OI.busy=false}})();OI.p=pr;pr.finally(()=>{if(OI.p===pr)OI.p=null});return pr}
/* smsm에 저장한 값(게임설정.txt)과 지킴이 상태(지킴이.txt) */
async function oiAux(){OI.master=null;OI.keep=null;try{const sh=await shareDir();if(!sh)return;
  try{OI.master=JSON.parse(await(await(await sh.getFileHandle('게임설정.txt')).getFile()).text())}catch(e){}
  try{OI.keep=JSON.parse(await(await(await sh.getFileHandle('지킴이.txt')).getFile()).text())}catch(e){}}catch(e){}}
const oiDiff=()=>OI.ini&&OI.master?[...OIK].filter(k=>OI.master[k]!=null&&k in OI.ini&&String(OI.master[k])!==OI.orig[k]):[];
/* 「지금 맞추기」: smsm 값으로 Options.ini 되돌리기 (지킴이와 같은 칸만) */
async function oiSync(){try{OI.ini=null;await oiLoad(1);if(!OI.ini)return alert(OI.err||'Options.ini를 못 읽었어요');
  const d=oiDiff();if(!d.length){oiSay('이미 smsm 값과 같아요');if(G.pbRefresh)pbRefresh();return}
  if(!confirm(`게임이 꺼져 있나요?\n\nsmsm에 저장한 값으로 ${d.length}개를 되돌려요:\n`+d.map(k=>{const f=GOPT.flatMap(g=>g[1]).find(x=>x[0]==k);return`· ${f?f[1]:k}`}).join('\n')))return;
  if(await OI.h.queryPermission({mode:'readwrite'})!=='granted'&&await OI.h.requestPermission({mode:'readwrite'})!=='granted')return alert('파일을 고칠 허용이 필요해요.');
  const o={};d.forEach(k=>o[k]=String(OI.master[k]));const txt=iniWrite(OI.txt,o);const w=await OI.h.createWritable();await w.write(txt);await w.close();
  OI.ini=null;await oiLoad(1);try{await ltSync()}catch(e){}renderOpt();if(G.pbRefresh)pbRefresh();oiSay(`smsm 값으로 ${d.length}개 되돌렸어요`)}
  catch(e){alert('맞추지 못했어요: '+e.message)}}
async function oiMaster(){const sh=await shareDir();if(!sh)return;const o={};for(const k in OI.orig)if(!OIVOL.has(k))o[k]=OI.orig[k];
  const w=await(await sh.getFileHandle('게임설정.txt',{create:true})).createWritable();await w.write(JSON.stringify(o,null,1));await w.close()}
async function oiSave(){const ch=oiChanged();if(!ch.length)return;try{
  if(await OI.h.queryPermission({mode:'readwrite'})!=='granted'&&await OI.h.requestPermission({mode:'readwrite'})!=='granted')return alert('파일을 고칠 허용이 필요해요.');
  const f=await OI.h.getFile();if(f.lastModified!==OI.m&&!confirm('그사이 Options.ini가 바뀌었어요(게임이 켜져 있었나요?).\n지금 내용으로 덮어쓸까요? 「취소」를 누르면 저장하지 않아요.'))return;
  const sh=await shareDir();if(sh){let has=true;try{await sh.getFileHandle('게임설정_원본.txt')}catch(e){has=false}if(!has){const w=await(await sh.getFileHandle('게임설정_원본.txt',{create:true})).createWritable();await w.write(OI.txt);await w.close()}}
  const o={};ch.forEach(k=>o[k]=OI.ini[k]);const txt=iniWrite(OI.txt,o);const w=await OI.h.createWritable();await w.write(txt);await w.close();
  OI.txt=txt;OI.m=(await OI.h.getFile()).lastModified;OI.orig={...OI.ini};await oiMaster();if(MC.ini&&MC.live)Object.assign(MC.ini,o);
  try{await ltSync()}catch(e){}renderOpt();oiSay(`저장했어요 (${ch.length}개) — 지킴이가 이 값을 지켜요`);if(typeof render=='function'&&!WIDEP())render()}
  catch(e){alert('저장하지 못했어요: '+e.message)}}
const WIDEP=()=>matchMedia('(min-width:900px)').matches;
const oiSay=t=>{const e=document.getElementById('oisay');if(e)e.textContent=t||''};
const oiTg=(k,on,inv)=>`<label class=tg2 title="${on?'켬':'끔'}"><input type=checkbox data-oi="${E(k)}" ${inv?'data-inv=1':''} ${on?'checked':''}><i></i></label>`;
function oiField([k,l,t,o,d]){if(!(k in OI.ini))return'';const v=OI.ini[k],ch=v!==OI.orig[k];let c='';
  if(t=='b'||t=='n'){const on=t=='n'?v=='0':v=='1';c=oiTg(k,on,t=='n')}
  return`<div class="mcf${ch?' chg':''}${t=='s'?'':' bool'}"><div class=mch>${c}<b>${E(l)}</b>${t=='s'?`<span class=mcc>${o.map(([x,y])=>`<button class="${v==x?'on':''}" data-a=oiset data-k=${k} data-v="${x}">${y}</button>`).join('')}</span>`:''}${ch?'<span class=mut style="font-size:11px">바뀜</span>':''}</div>${d?`<div class=mcd>${E(d)}</div>`:''}</div>`}
function renderOpt(){const C=document.getElementById('opc');if(G.pbRefresh)pbRefresh();if(!C)return;
  if(OI.busy||(!OI.ini&&!OI.err)){C.innerHTML='<div class=mcempty>Options.ini를 읽는 중…</div>';oiLoad().then(renderOpt);return}
  if(!OI.ini){C.innerHTML=`<div class=mcempty><p>${E(OI.err)}</p><div class=bar style="justify-content:center"><button data-a=oireload>${OI.perm?'폴더 허용':'다시 찾기'}</button><button data-a=oipick>Options.ini 직접 고르기</button></div></div>`;return}
  const ch=oiChanged(),raw=Object.keys(OI.ini).filter(k=>!OIK.has(k));
  C.innerHTML=`<div class=mcsv><b>게임 설정</b><span class=mut>모든 플레이 공통 · The Sims 4/Options.ini</span><span style="flex:1"></span><button data-a=oirevert ${ch.length?'':'disabled'}>취소</button><button class=pri data-a=oisave ${ch.length?'':'disabled'}>저장${ch.length?` (${ch.length})`:''}</button><button class=rl data-a=oireload title="파일 다시 읽기 (게임에서 바꾼 걸 바로 보고 싶을 때)">↻</button></div>
   <div class=mcsay><span id=oisay></span><span class=mut>고치면 지금 게임 폴더에 바로 써요. <b>게임을 끈 상태에서</b> 저장하세요. 지킴이를 설치해 두면 게임 업데이트로 바뀌어도 게임이 꺼져 있을 때 1분 안에 이 값으로 되돌려요(위 큰 칸들만, 아래 '그 밖의 설정'은 안 건드림).</span></div>
   <div class=mcp>${GOPT.map(([g,L])=>{const b=L.map(oiField).join('');return b?`<div class=mcgh><span class=hl>${g}</span></div>${b}`:''}).join('')}
   <details class=oiraw><summary>그 밖의 설정 ${raw.length}개 (화면·소리·카메라 등 — 원래 이름 그대로)</summary><table class=mctb>${raw.map(k=>`<tr class="${OI.ini[k]!==OI.orig[k]?'chg':''}"><th>${E(k)}</th><td><input class=mct data-oir="${E(k)}" value="${E(OI.ini[k])}"${OIVOL.has(k)?' disabled title="게임이 스스로 바꾸는 값이라 공통으로 맞추지 않아요"':''}></td></tr>`).join('')}</table></details></div>`}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset)return;
  if(t.dataset.oi){OI.ini[t.dataset.oi]=t.dataset.inv?(t.checked?'0':'1'):(t.checked?'1':'0');renderOpt()}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.oir!=null){OI.ini[t.dataset.oir]=t.value;t.closest('tr').classList.toggle('chg',t.value!==OI.orig[t.dataset.oir]);const b=document.querySelector('[data-a=oisave]'),n=oiChanged().length;if(b){b.disabled=!n;b.textContent='저장'+(n?` (${n})`:'')}const r=document.querySelector('[data-a=oirevert]');if(r)r.disabled=!n}});
async function oiClick(a,b){const k=b.dataset.k;switch(a){
  case'oisync':return oiSync();
  case'oiset':OI.ini[k]=b.dataset.v;return renderOpt();
  case'oisave':return oiSave();
  case'oirevert':if(!confirm('바꾼 것을 모두 취소할까요?'))return;OI.ini={...OI.orig};return renderOpt();
  case'oireload':if(oiChanged().length&&!confirm('저장 안 한 변경이 사라져요. 다시 읽을까요?'))return;OI.ask=1;await pfLoad(true);OI.ini=null;await oiLoad(1);OI.ask=0;return renderOpt();
  case'oipick':{if(!window.showOpenFilePicker)return;let h;try{[h]=await showOpenFilePicker({startIn:'documents',multiple:false})}catch(e){return}if(!/\.ini$/i.test(h.name))return alert('Options.ini를 골라 주세요');
    if(await h.requestPermission({mode:'readwrite'})!=='granted')return;await eaIdb('put','fh:ini',h);OI.ini=null;await oiLoad(1);return renderOpt()}}}
/* 창으로 돌아오면: 저장 안 한 변경이 없을 때만, 파일이 바뀌었으면 다시 읽음 */
addEventListener('focus',async()=>{if(typeof S=='undefined'||S.tab!='play')return;try{
  if(MC.h&&MC.cfg&&!changed().length){const f=await MC.h.getFile();if(f.lastModified!==MC.mtime){MC.pid=null;await mcLoad(1);rerender()}}
  if(OI.h&&OI.ini&&!oiChanged().length){const f=await OI.h.getFile();if(f.lastModified!==OI.m){OI.ini=null;await oiLoad(1);renderOpt()}}}catch(e){}});
G.MCST=()=>({mcN:MC.cfg?changed().length:0,mcOk:!!MC.cfg,mcErr:MC.err,live:MC.live,path:MC.path,where:MC.where,def:(PRE().find(x=>x.is_default)||{}).name||'',
  oiN:oiChanged().length,oi:OI.ini,oiErr:OI.err,spd:{0:'짧게',1:'보통',2:'길게'}[spdV()],mods:OI.ini?OI.ini.modsdisabled=='0'&&OI.ini.scriptmodsenabled=='1':null,oiDiff:oiDiff().length,master:!!OI.master,keep:OI.keep});
addEventListener('focus',()=>{if(OI.ini)oiAux().then(()=>{if(G.pbRefresh)pbRefresh()})});
G.OIUI={mount:renderOpt,load:oiLoad,onClick:oiClick,count:()=>oiChanged().length};
G.MCUI={mount(){renderMCTool();renderMC();renderMCDet()},load:mcLoad,onClick,ltSync:()=>ltSync(),count:()=>MC.cfg?changed().length+iniChanged().length:0,pid:()=>MC.pid,_:MC,_L:L,_G:GROUPS,_iniWrite:iniWrite,_iniParse:iniParse};
})(window);
addEventListener('beforeunload',e=>{if(window.MCUI&&MCUI.count()||window.OIUI&&OIUI.count()){e.preventDefault();e.returnValue=''}});
