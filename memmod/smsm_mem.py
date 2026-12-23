# smsm 추억 모드 — 0.30 (2026-12-23)
# 기록 파일: Documents/Electronic Arts/The Sims 4/smsm_추억/<세이브 번호>.json   (smsm 앱도 읽고 고침)
# 파일에 쓰는 때 = 게임을 저장할 때만. 저장 안 하고 끄면 그사이 생긴 추억은 버려짐(게임과 똑같이).
# 저장할 때 파일을 새로 읽어 smsm에서 고친·지운·더한 것은 그대로 두고, 새 추억만 덧붙임.
#   추억 하나 = {id, kind, text, p, when, tick, (other, oname, key, src='smsm', edited, est)}
#   심마다 gone = smsm에서 지운 추억의 key 목록(같은 사건이 다시 들어오지 않게)
#   심마다 astart = {연령 숫자: 그 연령이 된 게임 날짜}  pre = 생성 전 추억(추정)을 만들었음
# 0.16: 연령 일수 = 그 연령이 된 날을 1일차로 달력으로 셈(모든 심이 자정에 같이 넘어감)
#       정렬 = tick(게임 시각, 1분=1500) — tick 없는 추억은 날짜·시각으로 채움
#       나이 먹기 추억 = 30분 뒤가 아니라 실제로 나이 먹은 시각
#       불러올 때 파일과 세이브 시점이 다르면 가족 구성을 비교하지 않음(가짜 '동거인이 생김' 막기)
#       처음 알아본 심에게 수명 설정대로 거꾸로 계산한 태어남·연령 추억(추정)을 만듦
# 0.17: 모드에 없던 게임 이정표도 모두 추억으로(이름은 게임 한국어 이름)
# 0.18: smsm_공용/추억설정.json v2 (sscc 「추억모드 만들기」가 씀)
#       mems = 만든 추억 목록 [{id, on, src:[사건 열쇠…], text, p, once, pic, ic}] — 목록에 있는 것만 남김
#       사건 열쇠: kind:<모드 사건> · ms:<이정표> · bit:<관계 표시> · buff:<무드렛> · trait:<특성>
#       여러 사건을 한 추억으로 묶을 수 있음(집에서 태어남 + 병원에서 태어남 → 태어남)
#       문구: {기본} 모드 기본 문구 · {상대} 상대 이름 · {상대종류} 사람/강아지/고양이/말… · {나} 이 심 이름
#       pic: other = 상대 프로필 사진 · me = 이 심 프로필 사진 (smsm·알림이 보여 줌)
#       이정표 상대: 게임이 넘겨주는 심, 없으면 새로 들어온 반려동물·아기 (입양·망아지)
#       mems가 없으면 예전처럼 모드 기본 추억 전부
# 0.19: 집·병원 출생, 태어남(추정), 입양됨에 부모 이름 — 가계도의 부모 모두, 나이 많은 순
# 0.27: 문구 조각 — 사건이 넘겨주는 {나이}{생일}{부모}{원인}{관계}{직업}{단계}{직업변화}{기술}{야망}{금액}{분야}{대학}{전공}{가구}
#       만든 추억마다 per(사건별 문구)·cases(경우별 말: {생일} 축하함/잊혀짐, {직업변화} 취직/해고…)
#       경우별 말을 바꾸면 {기본} 안의 그 말도 같이 바뀜
# 0.26: '과학의 힘으로 아이를 얻음'을 따로 된 사건(kind:child_science)으로 — sscc에서 문구·아이콘을 따로 고칠 수 있게
# 0.25: 과학의 힘으로 가진 아기는 임신 때 따로 남기지 않고, 태어날 때 '과학의 힘으로 아이를 얻음 — 아기' 하나로
# 0.24: '나를 알게 됨' → '자아 발견 · <얻은 특성>' + 특성 아이콘 배지 (특성이 이정표 앞뒤 30분 안에 생기면)
# 0.23: 아기가 영아가 되는 것도 추억으로(생일 문구 없이) · 나이 먹기 추억에 작은 배지 — 생일을 축하함(이정표 아이콘)/잊혀진 생일(무드렛 아이콘)
#       게임이 '잊혀진 생일' 무드렛을 주면 그걸로도 판별
# 0.22: 생일 케이크 촛불을 분 걸 나이 먹기 2시간 전~30분 뒤까지 봄 (전에는 몇 초 안만 봐서 '잊혀진 생일'로 잘못 남을 수 있었음)
# 0.21: 과학의 힘으로 아기를 가지면 '임신함'은 남기지 않음 (상대 없음·자기 자신·SCIENCE 출처, 시작 6시간 안에 태어나면 바꿔 줌)
#       0.19에서 빠뜨린 부모 목록(ps)을 되살림 — 아이가 태어남·손주·조카·동생 추억
# 0.20: 입양된 아이도 태어남(추정)·연령 추억(추정)을 받음 (태어남(추정)에는 입양 부모 이름을 붙이지 않음)
# 오류: 같은 폴더 오류.txt / 처음 보는 관계 표시 이름: 기록_시험.txt
# 추억 보기(이번 판): 치트 창(Ctrl+Shift+C)에 memories
import os, json, time, traceback, uuid, math, re

import services
import sims4.commands
import sims4.resources
from event_testing.test_events import TestEvent
from sims4.localization import LocalizationHelperTuning

VERSION = '0.30'
TPM = 1500                  # 게임 1분 = 1500 tick
TPD = TPM * 1440            # 게임 하루
AGE_ORDER = (1, 128, 2, 4, 8, 16, 32, 64)   # 아기 → 영아 → 유아 → 어린이 → 청소년 → 청년 → 중년 → 노년
# 수명 '보통' 기본 일수 — 게임에서 못 읽을 때만 씀
AGE_DAYS_DEF = {1: 3, 128: 3, 2: 3, 4: 7, 8: 13, 16: 24, 32: 24}
AGE_KO = {1: '아기', 128: '영아', 2: '유아', 4: '어린이', 8: '청소년', 16: '청년', 32: '중년', 64: '노년'}
SEASON_KO = {'SPRING': '봄', 'SUMMER': '여름', 'FALL': '가을', 'WINTER': '겨울'}
STRONG, MID, WEAK = 3, 2, 1

# ---------- 성장 발달(영아·유아·어린이) 이정표 이름 ----------
GROW = {
    'infantMilestones_FineMotor_Clapping': '처음 박수를 침', 'infantMilestones_FineMotor_Grabbing': '처음 물건을 잡음',
    'infantMilestones_FineMotor_PincerGrasp': '손가락으로 집기 시작함', 'infantMilestones_FineMotor_Reaching': '손을 뻗기 시작함',
    'infantMilestones_FineMotor_ToeInMouth': '발가락을 입에 넣음', 'infantMilestones_FineMotor_Waving': '처음 손을 흔듦',
    'infantMilestones_Generic_FirstBath': '첫 목욕', 'infantMilestones_Generic_FirstBlowout': '기저귀 대참사',
    'infantMilestones_Generic_FirstBubbleBath': '첫 거품 목욕', 'infantMilestones_Generic_FirstFingerFood': '처음 손으로 음식을 먹음',
    'infantMilestones_Generic_FirstFoodAny': '첫 이유식', 'infantMilestones_Generic_FirstTripToPark': '처음 공원에 감',
    'infantMilestones_Generic_FirstVacation': '첫 여행', 'infantMilestones_Generic_FirstVisitToFamilyMember': '처음 친척 집에 감',
    'infantMilestones_Generic_FirstVisitors': '처음 손님을 맞음', 'infantMilestones_Generic_PeesOnParent': '부모에게 오줌을 쌈',
    'infantMilestones_Generic_SleptThroughNight': '처음 밤새 푹 잠', 'infantMilestones_Generic_Smile_AgeUpToInfant': '첫 미소',
    'infantMilestones_GrossMotor_Crawl': '기어 다니기 시작함', 'infantMilestones_GrossMotor_Creep': '배밀이를 시작함',
    'infantMilestones_GrossMotor_Dance': '처음 춤을 춤', 'infantMilestones_GrossMotor_LiftHead': '고개를 듦',
    'infantMilestones_GrossMotor_PullToStand': '잡고 일어섬', 'infantMilestones_GrossMotor_RollOverToBack': '뒤집기 (등으로)',
    'infantMilestones_GrossMotor_RollOverToTummy': '뒤집기 (배로)', 'infantMilestones_GrossMotor_SitUp': '혼자 앉음',
    'infantMilestones_Social_Babble': '옹알이를 시작함', 'infantMilestones_Social_BlowKiss': '처음 뽀뽀를 날림',
    'infantMilestones_Social_BlowRaspberry': '투레질을 함', 'infantMilestones_Social_Coo': '쿠잉을 함',
    'infantMilestones_Social_FirstWord': '첫마디', 'infantMilestones_Social_Laugh': '처음 소리 내어 웃음',
    'infantMilestones_Social_PeekABoo': '까꿍 놀이',
    'lifeMilestone_Toddler_AskedWhy': '처음 "왜?"라고 물음',
    'lifeMilestone_Toddler_FirstFriend': '첫 친구', 'lifeMilestone_Toddler_FirstNightmare': '첫 악몽',
    'lifeMilestone_Toddler_FirstTimeDaycare': '처음 어린이집에 감', 'lifeMilestone_Toddler_LearnedToClimbStairs': '계단을 오름',
    'lifeMilestone_Toddler_LearnedToDance': '춤을 배움', 'lifeMilestone_Toddler_LearnedToRun': '뛰기 시작함',
    'lifeMilestone_Toddler_LearnedToTalk': '말을 배움', 'lifeMilestone_Toddler_LearnedToWalk': '첫걸음',
    'lifeMilestone_Toddler_MaxCommunication': '의사소통 기술 최고', 'lifeMilestone_Toddler_MaxImagination': '상상력 기술 최고',
    'lifeMilestone_Toddler_MaxMovement': '움직임 기술 최고', 'lifeMilestone_Toddler_MaxPotty': '배변 훈련을 마침',
    'lifeMilestone_Toddler_MaxThinking': '사고력 기술 최고', 'lifeMilestone_Toddler_PlayedWithOthers': '처음 다른 아이와 놂',
    'lifeMilestone_Toddler_ReadFirstBook': '첫 책을 읽음', 'lifeMilestone_Toddler_StudiedLetters': '글자를 배움',
    'lifeMilestone_Toddler_StudiedNumbers': '숫자를 배움', 'lifeMilestone_Toddler_StudiedShapes': '모양을 배움',
    'lifeMilestone_Toddler_ThrewTantrum': '처음 떼를 씀',
    'lifeMilestone_LostFirstTooth': '첫 이가 빠짐', 'lifeMilestone_LearnedToRideBike': '자전거를 배움',
    'lifeMilestone_FirstDayOfGradeSchool': '처음 학교에 감', 'lifeMilestone_BeganPuberty': '사춘기가 시작됨',
}
# 인생 이정표 → 추억 (종류, 글, 세기). 관계·출생·결혼처럼 다른 길로 받는 것은 뺌
_DEG = {'ArtHistory': '미술사', 'Biology': '생물학', 'Communications': '커뮤니케이션', 'ComputerScience': '컴퓨터 과학',
        'CulinaryArts': '요리', 'Drama': '연극', 'Economics': '경제학', 'FineArt': '순수 미술', 'History': '역사',
        'LanguageLiterature': '언어·문학', 'Physics': '물리학', 'Psychology': '심리학', 'Villainy': '악당학'}
LIFE = {
    # 학교·대학
    'lifeMilestone_HighSchoolGraduated': ('school', '고등학교를 졸업함', STRONG),
    'lifeMilestone_HighSchoolDroppedOut': ('school', '고등학교를 그만둠', STRONG),
    'lifeMilestone_HighSchoolExpelled': ('school', '고등학교에서 퇴학당함', STRONG),
    'lifeMilestone_PromRoyalty': ('school', '프롬 킹·퀸으로 뽑힘', MID),
    'lifeMilestone_ReachedTopOfAfterSchoolActivity': ('school', '방과 후 활동에서 최고가 됨', MID),
    'lifeMilestone_FirstHopscotchWin': ('play', '처음 사방치기에서 이김', WEAK),
    'lifeMilestone_FirstMarblesWin': ('play', '처음 구슬치기에서 이김', WEAK),
    # 일
    'lifeMilestone_GotJob': ('job', '일자리를 얻음', MID),
    'lifeMilestone_QuitJob': ('job', '일을 그만둠', MID),
    'lifeMilestone_GotFired': ('job', '해고당함', STRONG),
    'lifeMilestone_GotLaidOff': ('job', '정리 해고당함', STRONG),
    'lifeMilestone_FirstPromotion': ('job', '처음 승진함', MID),
    'lifeMilestone_ReachedTopOfCareer': ('job', '직업에서 정상에 오름', STRONG),
    'lifeMilestone_Retired': ('job', '은퇴함', STRONG),
    'lifeMilestone_FirstTimeBurningOut': ('job', '처음 번아웃이 옴', MID),
    'lifeMilestone_SmallBusiness_Register': ('job', '내 가게를 차림', STRONG),
    'lifeMilestone_SmallBusiness_FirstSimoleon': ('job', '내 가게에서 첫 돈을 범', MID),
    'lifeMilestone_SmallBusiness_Sell': ('job', '내 가게를 팖', MID),
    # 명성·평판
    'lifeMilestone_MaxStarCelebrity': ('fame', '최고 스타가 됨', STRONG),
    'lifeMilestone_ReputationAtrocious': ('fame', '평판이 바닥을 침', MID),
    'lifeMilestone_ReputationPristine': ('fame', '평판이 최고가 됨', MID),
    'lifeMilestone_Hermit': ('fame', '은둔자가 됨', MID),
    # 집·돈
    'lifeMilestone_WonLottery': ('money', '복권에 당첨됨', STRONG),
    'lifeMilestone_GotEvicted': ('home', '집에서 쫓겨남', STRONG),
    'lifeMilestone_FirstFire': ('home', '처음 불이 남', MID),
    'lifeMilestone_FirstBreakIn': ('home', '처음 도둑이 듦', MID),
    'lifeMilestone_FirstBurglarVisit': ('home', '처음 도둑을 마주침', MID),
    'lifeMilestone_FirstMoldExposure': ('home', '처음 곰팡이에 시달림', WEAK),
    # 죽음·특별
    'lifeMilestone_SavedFromDeath': ('special', '죽을 뻔하다 살아남', STRONG),
    'lifeMilestone_Resurrected': ('special', '되살아남', STRONG),
    'lifeMilestone_ResurrectedBySim': ('special', '누군가 덕분에 되살아남', STRONG),
    'lifeMilestone_ResurrectedSim': ('special', '누군가를 되살림', STRONG),
    'lifeMilestone_EatenByCowplant': ('special', '카우플랜트에게 먹힐 뻔함', STRONG),
    'lifeMilestone_StruckByLightning': ('special', '번개에 맞음', MID),
    'lifeMilestone_AbductedByAliens': ('special', '외계인에게 납치됨', STRONG),
    'lifeMilestone_FirstTimePossessed': ('special', '처음 빙의됨', MID),
    'lifeMilestone_Firsts_FirstObjectPossession': ('special', '처음 물건에 홀림', WEAK),
    'lifeMilestone_Firsts_FirstMarkofEdith': ('special', '처음 에디스의 표식을 받음', WEAK),
    'lifeMilestone_Firsts_FirstFuneral': ('special', '처음 장례식에 감', MID),
    'lifeMilestone_Firsts_FirstLoss': ('special', '처음 누군가를 잃음', STRONG),
    'lifeMilestone_SurvivedHauntedHouse': ('special', '귀신의 집에서 살아남', MID),
    'lifeMilestone_SmackedByAgnes': ('special', '애그니스에게 맞음', WEAK),
    'lifeMilestone_DefeatedMotherPlant': ('special', '마더 플랜트를 물리침', STRONG),
    'lifeMilestone_Life_Reincarnated': ('special', '환생함', STRONG),
    'lifeMilestone_Life_HadSimGrim': ('special', '저승사자의 아이를 가짐', STRONG),
    'lifeMilestone_Social_WoohooGrim': ('special', '저승사자와 관계를 맺음', MID),
    'lifeMilestone_Life_TooMuchNectar': ('special', '넥타를 너무 많이 마심', WEAK),
    'lifeMilestone_Life_FinishUnfinishedBusiness': ('special', '이승의 미련을 풂', STRONG),
    'lifeMilestone_Life_TopEvilGhost': ('special', '최고의 악령이 됨', MID),
    'lifeMilestone_Life_TopGoodGhost': ('special', '최고의 착한 유령이 됨', MID),
    'lifeMilestone_Life_CryptFriend': ('special', '지하 묘지에서 친구를 사귐', MID),
    'lifeMilestone_SylvanGlade': ('place', '실반 글레이드를 찾음', MID),
    'lifeMilestone_Sixam': ('place', '식삼에 감', MID),
    'lifeMilestone_ForgottenGrotto': ('place', '잊힌 동굴을 찾음', MID),
    'lifeMilestone_OmiscanTemple': ('place', '오미스칸 신전을 탐험함', MID),
    'lifeMilestone_WonVillageFair': ('play', '마을 축제에서 우승함', MID),
    'lifeMilestone_GotFirstTattoo': ('body', '첫 문신을 새김', MID),
    'lifeMilestone_SelfDiscovery': ('self', '자아 발견', MID),
    'lifeMilestone_FirstBladderFail': ('oops', '처음 바지에 실수함', WEAK),
    'lifeMilestone_FirstEnergyFail': ('oops', '처음 지쳐 쓰러짐', WEAK),
    'lifeMilestone_FirstFight': ('fight', '처음 크게 싸움', MID),
    'lifeMilestone_Enemy': ('fight', '처음 원수가 생김', MID),
    'lifeMilestone_Life_MidLifeCrisis_Adventure': ('life', '중년의 위기를 넘김 (모험)', STRONG),
    'lifeMilestone_Life_MidLifeCrisis_Create': ('life', '중년의 위기를 넘김 (창작)', STRONG),
    'lifeMilestone_Life_MidLifeCrisis_Relationship': ('life', '중년의 위기를 넘김 (관계)', STRONG),
    'lifeMilestone_Life_MidLifeCrisis_Success': ('life', '중년의 위기를 넘김 (성공)', STRONG),
    'lifeMilestone_Life_FinishBucketList': ('life', '버킷 리스트를 다 이룸', STRONG),
    'lifeMilestone_ChildhoodPhase': ('life', '유년기를 지나옴', WEAK),
    # 오컬트
    'lifeMilestone_BecameVampire': ('occult', '뱀파이어가 됨', STRONG),
    'lifeMilestone_BecameWerewolf': ('occult', '늑대인간이 됨', STRONG),
    'lifeMilestone_BecameMermaid': ('occult', '인어가 됨', STRONG),
    'lifeMilestone_BecameSpellcaster': ('occult', '마법사가 됨', STRONG),
    'lifeMilestone_BecameFairyOccult': ('occult', '요정이 됨', STRONG),
    'lifeMilestone_BecamePlantSim': ('occult', '식물 심이 됨', STRONG),
    'lifeMilestone_BecameNonOccult': ('occult', '평범한 심으로 돌아옴', STRONG),
    'lifeMilestone_WerewolfPackLeaderA': ('occult', '늑대 무리의 우두머리가 됨', STRONG),
    'lifeMilestone_WerewolfPackLeaderB': ('occult', '늑대 무리의 우두머리가 됨', STRONG),
    # 동물
    'lifeMilestone_AdoptedPet': ('pet', '반려동물을 들임', MID),
    'lifeMilestone_Life_AdoptedHorse': ('pet', '말을 들임', MID),
    'lifeMilestone_AdoptedTiger': ('pet', '호랑이를 들임', MID),
    'lifeMilestone_Life_FoalBirth': ('pet', '망아지가 태어남', MID),
    'lifeMilestone_FirstVictory_HorseCompetition': ('pet', '처음 승마 대회에서 이김', MID),
    'lifeMilestone_UltimateChampion_HorseCompetition': ('pet', '승마 대회 최고 챔피언이 됨', STRONG),
}
for _k, _v in _DEG.items():
    LIFE['lifeMilestone_EarnedDegree_' + _k] = ('school', '학위를 받음 (%s)' % _v, STRONG)

# 야망 이름 (smsm game.json에서 — DLC를 사면 다시 뽑기)
ASP_TR = {"9282": "마스터 셰프", "9283": "음료 혼합의 달인", "9469": "영혼의 동반자", "23824": "연애 중독자", "25114": "보디빌더", "25148": "엄청난 갑부", "25149": "저택의 귀족", "25275": "스타 코미디언", "25276": "만인의 친구", "25277": "파티광", "25380": "공공의 적", "25381": "장난의 대가", "25440": "만물박사", "25441": "컴퓨터 고수", "25442": "괴팍한 천재", "25547": "탁월한 화가", "25548": "베스트셀러 작가", "25549": "음악 천재", "25690": "천방지축 악동", "25691": "미술 신동", "25692": "사교 나비", "25693": "영재", "25785": "명문가", "25786": "행복한 대가족", "40647": "프리랜서 식물학자", "40648": "낚시 전문가", "40649": "큐레이터", "108621": "캠핑 마니아", "122911": "무리의 우두머리", "132266": "구운 치즈 샌드위치", "144947": "도시 토박이", "154779": "착한 뱀파이어", "155320": "마스터 뱀파이어", "155355": "뱀파이어 가족", "165023": "최고의 부모", "171763": "진정한 동물의 친구", "178992": "정글 탐험가", "179021": "고고학자", "192891": "세계적인 유명인", "192952": "화가", "193521": "대배우", "198698": "긍정의 기운 챌린지", "199862": "유행의 선도자", "199864": "셰프", "199865": "운동선수", "201593": "긍정의 기운 챌린지", "204020": "스트레인저빌의 수수께끼", "211968": "해변의 삶", "217371": "주문과 마법", "217384": "물약 조달자", "227099": "학술", "231598": "마스터 메이커", "232039": "환경 혁신가", "239956": "뜨개질 {F0.여왕}{M0.제왕}", "256745": "터무니없이 불결함", "256746": "완벽한 청결", "260900": "시골 관리인", "270850": "내적 평화", "270852": "참선 현자", "270853": "셀프 케어 전문가", "274010": "이웃의 고민 상담가", "275416": "애정 빌런", "282914": "추앙 받는 아이콘", "283111": "드라마 라마", "283112": "목표 지향", "283113": "짜릿한 인생", "290415": "늑대인간의 새로운 시작", "290416": "외로운 늑대", "290417": "협동체의 사절", "290418": "반항적인 와일드팡", "290419": "치료제 수색자", "308414": "파자마 파티광", "308415": "몸과 마음", "308416": "놀이 대장", "308417": "창의력 천재", "321396": "챔피언 기수", "335219": "시장 거물", "339002": "가전 마법사", "339115": "과즙 제조 전문가", "341030": "수준 높은 입주자", "341031": "별 다섯 개짜리 부동산 거물", "341032": "토마랑 지식의 샘", "341033": "비밀의 탐구자", "378861": "영혼의 여정", "380173": "유령 역사가", "396862": "나쁜 손버릇", "406907": "마스터 멘토", "406909": "존경받는 기업가", "443381": "요정 이야기", "443429": "불협화음 요정", "443430": "조화로운 요정", "444082": "엘릭서 지상주의자", "444083": "자연 유목민", "492782": "원한의 달인"}
ASP_ST = {"9199": [9282, 1], "9200": [9282, 2], "24917": [9282, 3], "24918": [9282, 4], "9201": [9283, 1], "9202": [9283, 2], "24915": [9283, 3], "24916": [9283, 4], "9459": [23824, 1], "9465": [9469, 2], "24957": [9469, 3], "24958": [9469, 4], "9464": [23824, 2], "24961": [23824, 3], "24962": [23824, 4], "12189": [25114, 1], "12191": [25114, 2], "12192": [25114, 3], "12193": [25114, 4], "25141": [25148, 1], "25139": [25148, 2], "25140": [25148, 3], "25142": [25148, 4], "25143": [25149, 1], "25144": [25149, 2], "25145": [25149, 3], "25146": [25149, 4], "110769": [25275, 1], "25267": [25275, 2], "25268": [25275, 3], "25269": [25275, 4], "25262": [25277, 1], "25264": [25276, 2], "25265": [25276, 3], "25266": [25276, 4], "25270": [25277, 2], "25271": [25277, 3], "25272": [25277, 4], "34004": [25381, 1], "25375": [25380, 2], "25376": [25380, 3], "25377": [25380, 4], "25371": [25381, 2], "25372": [25381, 3], "25374": [25381, 4], "25447": [25442, 1], "25456": [25440, 2], "25457": [25440, 3], "25455": [25440, 4], "25448": [25441, 1], "25449": [25441, 2], "25450": [25441, 3], "25451": [25441, 4], "25452": [25442, 2], "25453": [25442, 3], "25454": [25442, 4], "25557": [25547, 1], "25559": [25547, 2], "25560": [25547, 3], "25561": [25547, 4], "25566": [25548, 1], "25563": [25548, 2], "25564": [25548, 3], "25565": [25548, 4], "25567": [25549, 1], "25568": [25549, 2], "25569": [25549, 3], "25571": [25549, 4], "25699": [25690, 1], "25700": [25690, 2], "25701": [25690, 3], "25727": [25691, 1], "25703": [25691, 2], "25704": [25691, 3], "25705": [25692, 1], "25706": [25692, 2], "25707": [25692, 3], "25708": [25693, 1], "25709": [25693, 2], "25710": [25693, 3], "25787": [25786, 1], "25789": [25786, 2], "25794": [25785, 3], "25795": [25785, 4], "25792": [25786, 3], "25793": [25786, 4], "40657": [40647, 1], "40658": [40647, 2], "40659": [40647, 3], "40660": [40647, 4], "40718": [40648, 1], "40664": [40648, 2], "40665": [40648, 3], "40666": [40648, 4], "40656": [40649, 1], "40661": [40649, 2], "40662": [40649, 3], "40663": [40649, 4], "108624": [108621, 1], "108625": [108621, 2], "108626": [108621, 3], "108627": [108621, 4], "122890": [122911, 1], "122892": [122911, 2], "122893": [122911, 3], "122894": [122911, 4], "132268": [132266, 1], "132272": [132266, 2], "132278": [132266, 3], "141956": [144947, 1], "141957": [144947, 2], "141958": [144947, 3], "141959": [144947, 4], "154808": [154779, 1], "154773": [154779, 2], "154774": [154779, 3], "154775": [154779, 4], "155351": [155320, 1], "155352": [155320, 2], "155353": [155320, 3], "155354": [155320, 4], "155345": [155355, 1], "155347": [155355, 2], "155348": [155355, 3], "155349": [155355, 4], "167785": [165023, 1], "165032": [165023, 2], "165068": [165023, 3], "165069": [165023, 4], "171758": [171763, 1], "171759": [171763, 2], "171760": [171763, 3], "171761": [171763, 4], "178995": [178992, 1], "178997": [178992, 2], "178998": [178992, 3], "178999": [178992, 4], "179025": [179021, 1], "179026": [179021, 2], "179027": [179021, 3], "179028": [179021, 4], "192886": [192891, 1], "192887": [192891, 2], "192888": [192891, 3], "192889": [192891, 4], "192930": [192952, 1], "197679": [192952, 2], "197680": [192952, 3], "197681": [192952, 4], "193514": [193521, 1], "193515": [193521, 2], "193516": [193521, 3], "193517": [193521, 4], "198702": [198698, 1], "198703": [198698, 2], "198704": [198698, 3], "198705": [198698, 4], "199867": [199862, 1], "201235": [199862, 2], "201232": [199862, 3], "201229": [199862, 4], "200590": [199864, 1], "201236": [199864, 2], "201233": [199864, 3], "201230": [199864, 4], "200591": [199865, 1], "201234": [199865, 2], "201231": [199865, 3], "201228": [199865, 4], "201496": [201593, 1], "201495": [201593, 2], "201494": [201593, 3], "201493": [201593, 4], "204039": [204020, 1], "204040": [204020, 2], "204041": [204020, 3], "204042": [204020, 4], "211945": [211968, 1], "211946": [211968, 2], "211947": [211968, 3], "211944": [211968, 4], "217341": [217371, 1], "217342": [217371, 2], "217343": [217371, 3], "217344": [217371, 4], "217387": [217384, 1], "217388": [217384, 2], "217390": [217384, 3], "217389": [217384, 4], "226994": [227099, 1], "226995": [227099, 2], "226996": [227099, 3], "226997": [227099, 4], "231476": [231598, 1], "231636": [231598, 2], "231640": [231598, 3], "231647": [231598, 4], "231910": [232039, 1], "231911": [232039, 2], "231912": [232039, 3], "239959": [239956, 1], "239960": [239956, 2], "239961": [239956, 3], "239958": [239956, 4], "256736": [256745, 1], "256739": [256745, 2], "256741": [256745, 3], "256742": [256745, 4], "256735": [256746, 1], "256740": [256746, 2], "256743": [256746, 3], "256744": [256746, 4], "260906": [260900, 1], "260907": [260900, 2], "260908": [260900, 3], "260909": [260900, 4], "270855": [270850, 1], "270856": [270852, 1], "270857": [270853, 1], "273849": [274010, 1], "275417": [275416, 1], "282200": [282914, 1], "282240": [282914, 2], "282320": [282914, 3], "282183": [283111, 1], "283088": [283111, 2], "283089": [283111, 3], "282198": [283112, 1], "283106": [283112, 2], "283108": [283112, 3], "282192": [283113, 1], "283109": [283113, 2], "283110": [283113, 3], "290421": [290415, 1], "290422": [290416, 1], "290423": [290417, 1], "290424": [290418, 1], "290425": [290419, 1], "308381": [308414, 1], "308382": [308414, 2], "308383": [308414, 3], "308375": [308415, 1], "308376": [308415, 2], "308377": [308415, 3], "308378": [308416, 1], "308379": [308416, 2], "308380": [308416, 3], "308372": [308417, 1], "308373": [308417, 2], "308374": [308417, 3], "321395": [321396, 1], "335215": [335219, 1], "335216": [335219, 2], "335217": [335219, 3], "335218": [335219, 4], "338995": [339002, 1], "338996": [339002, 2], "338997": [339002, 3], "338998": [339002, 4], "339120": [339115, 1], "341039": [341030, 1], "341040": [341030, 2], "341041": [341030, 3], "341035": [341031, 1], "341036": [341031, 2], "341037": [341031, 3], "341043": [341032, 1], "341044": [341032, 2], "341045": [341032, 3], "341047": [341033, 1], "341048": [341033, 2], "341049": [341033, 3], "377605": [378861, 1], "378311": [380173, 1], "378312": [380173, 2], "378313": [380173, 3], "378314": [380173, 4], "396848": [396862, 1], "406898": [406907, 1], "406899": [406907, 2], "406900": [406907, 3], "406901": [406907, 4], "406903": [406909, 1], "406904": [406909, 2], "406905": [406909, 3], "406906": [406909, 4], "443380": [443381, 1], "443386": [443381, 2], "443428": [443429, 1], "443427": [443430, 1], "444085": [444082, 1], "444086": [444082, 2], "444087": [444082, 3], "444089": [444083, 1], "456801": [444083, 2], "492713": [492782, 1], "492758": [492782, 2], "492759": [492782, 3], "492760": [492782, 4]}
CAREER_KO = {
    'career_Adult_Active_ActorCareer': '배우', 'career_Adult_Active_Doctor': '의사', 'career_Adult_Active_Scientist': '과학자',
    'career_Adult_Astronaut': '우주비행사', 'career_Adult_Athletic': '운동선수', 'career_Adult_Business': '비즈니스',
    'career_Adult_Criminal': '범죄자', 'career_Adult_Culinary': '요리사', 'career_Adult_Entertainer': '엔터테이너',
    'career_Adult_Freelancer_Artist': '프리랜서 예술가', 'career_Adult_Painter': '화가', 'career_Adult_SecretAgent': '비밀 요원',
    'career_Adult_StyleInfluencer': '스타일 인플루언서', 'career_Adult_TechGuru': '기술 전문가', 'career_Adult_Writer': '작가',
    'career_Adult_PartTime_Babysitter': '베이비시터', 'career_Adult_PartTime_Barista': '바리스타', 'career_Adult_PartTime_Diver': '잠수부',
    'career_Adult_PartTime_FastFood': '패스트푸드 직원', 'career_Adult_PartTime_Fisherman': '어부', 'career_Adult_PartTime_Lifeguard': '인명 구조원',
    'career_Adult_PartTime_ManualLabor': '육체노동자', 'career_Adult_PartTime_Retail': '판매원',
    'careers_Adult_Active_Reaper': '저승사자', 'careers_Adult_Activist': '정치인', 'careers_Adult_CivilDesigner': '도시 설계사',
    'careers_Adult_Conservationist': '환경 보호 운동가', 'careers_Adult_Critic': '평론가', 'careers_Adult_Education': '교육자',
    'careers_Adult_Engineer': '엔지니어', 'careers_Adult_Gardener': '정원사', 'careers_Adult_InteriorDecorator': '인테리어 디자이너',
    'careers_Adult_Law': '법조인', 'careers_Adult_Military': '군인', 'careers_Adult_Mortician': '장의사', 'careers_Adult_SocialMedia': '소셜 미디어',
    'careers_Adult_Freelancer_Agency_Fashion_Photographer': '패션 사진작가', 'careers_Adult_Freelancer_Agency_Maker': '프리랜서 메이커',
    'careers_Adult_Freelancer_Agency_ParanormalInvestigator': '초자연 조사관', 'careers_Adult_Freelancer_Agency_Programmer': '프리랜서 프로그래머',
    'careers_Adult_Freelancer_Agency_Writer': '프리랜서 작가', 'careers_Adult_Freelancer_No_Agency': '프리랜서',
    'careers_Adult_PartTime_Handyperson': '수리공', 'detectiveCareer_1': '형사', 'workFromHomeCareer_Naturopath': '자연 요법사',
    'career_Teen_Babysitter': '베이비시터', 'career_Teen_Barista': '바리스타', 'career_Teen_FastFood': '패스트푸드 직원',
    'career_Teen_Lifeguard': '인명 구조원', 'career_Teen_ManualLabor': '육체노동자', 'career_Teen_Retail': '판매원',
    'career_Teen_SimsfluencerSideHustle': '심즈플루언서', 'career_Teen_StreamerSideHustle': '스트리머',
    'careers_Adult_PartTime_SimsfluencerSideHustle': '심즈플루언서', 'careers_Adult_PartTime_StreamerSideHustle': '스트리머',
}
SCHOOL = {'career_Child_GradeSchool': '초등학교', 'career_Teen_HighSchool': '고등학교'}

# 기술 이름 (기술 최고 레벨 추억)
SKILL_KO = {
    'Acting': '연기', 'Apothecary': '약제', 'Archaeology': '고고학', 'Baking': '베이킹', 'Bartending': '믹솔로지',
    'Charisma': '카리스마', 'Comedy': '코미디', 'DJMixing': 'DJ 믹싱', 'EquestrianSkill': '승마', 'Fabrication': '제작',
    'Fishing': '낚시', 'FlowerArranging': '꽃꽂이', 'Gardening': '원예', 'GourmetCooking': '고급 요리', 'Guitar': '기타',
    'Handiness': '손재주', 'Herbalism': '약초학', 'HomestyleCooking': '요리', 'Knitting': '뜨개질', 'Logic': '논리',
    'Mischief': '장난', 'Painting': '그림', 'Papercraft': '종이 공예', 'Parenting': '육아', 'Photography': '사진',
    'Piano': '피아노', 'PipeOrgan': '파이프 오르간', 'Pottery': '도예', 'Programming': '프로그래밍',
    'ResearchDebate': '연구·토론', 'Robotics': '로봇 공학', 'RocketScience': '로켓 과학', 'Singing': '노래',
    'Tattooing': '문신', 'Veterinarian': '수의학', 'VideoGaming': '비디오 게임', 'Violin': '바이올린',
    'Wellness': '웰니스', 'Writing': '글쓰기', 'Dancing': '춤', 'DivingBoard': '다이빙', 'Entrepreneur': '사업',
    'JuiceFizzing': '탄산 주스', 'JuicePong': '주스 퐁', 'LocalCulture': '현지 문화', 'MediaProduction': '미디어 제작',
    'Medium': '영매', 'PingPong': '탁구', 'RanchNectar': '목장 넥타', 'Thanatology': '죽음학', 'Fitness': '운동',
    'Archery': '양궁', 'Bowling': '볼링', 'Creativity': '창의력', 'Mental': '정신', 'Motor': '운동 능력',
    'Social': '사교', 'CrossStitch': '십자수', 'DogTraining': '개 훈련',
    'Communication': '의사소통', 'Imagination': '상상력', 'Movement': '몸놀림', 'Potty': '배변', 'Thinking': '사고력',
}

# ---------- 관계 표시 → 추억 ----------
# (종류, 글, 세기, 한 번만 기준) — 'pair' 같은 상대와 한 번, 'day' 같은 상대와 하루 한 번
BITS = {
    'HasBeenFriends': ('friend', '{o}와 친구가 됨', MID, 'pair'),
    'friendship-bff': ('bff', '{o}와 단짝이 됨', MID, 'pair'),
    'friendship-bff_BromanticPartner': ('bff', '{o}와 단짝이 됨', MID, 'pair'),
    'friendship-bff_Evil': ('bff', '{o}와 단짝이 됨', MID, 'pair'),
    'HaveBeenRomantic': ('love', '{o}와 사랑에 빠짐', STRONG, 'pair'),
    'romantic-Significant_Other': ('lover', '{o}와 연인이 됨', MID, 'day'),
    'romantic-Engaged': ('engage', '{o}와 약혼함', STRONG, 'day'),
    'romantic-Married': ('marry', '{o}와 결혼함', STRONG, 'day'),
    'romantic-Divorced': ('divorce', '{o}와 이혼함', STRONG, 'day'),
    # 헤어짐은 '이별' 상호작용에서 차임/차버림으로만 남김 (연인·약혼 사이일 때)
    # 감정 표시(오래가는 것) — 사용자가 고른 새 추억
    'sentimentBit_Actor_HasCrushOn_Target_LT_generic': ('crush', '{o}를 짝사랑하기 시작함', MID, 'pair'),
    'sentimentBit_Crush_LT_generic': ('crush', '{o}를 짝사랑하기 시작함', MID, 'pair'),
    'sentimentBit_Actor_HurtBy_Target_LT_generic': ('hurt_deep', '{o}에게 깊이 상처받음', STRONG, 'day'),
    'sentimentBit_Hurt_LT_generic': ('hurt_deep', '{o}에게 깊이 상처받음', STRONG, 'day'),
    'sentimentBit_Actor_BitterAt_Target_LT_grudge': ('grudge', '{o}에게 견딜 수 없는 원한이 생김', STRONG, 'day'),
    'sentimentBit_Bitter_LT_grudge': ('grudge', '{o}에게 견딜 수 없는 원한이 생김', STRONG, 'day'),
    'sentimentBit_Actor_EnamoredBy_Target_LT_Family_InLaw': ('romance_inlaw', '사돈인 {o}와 로맨스가 시작됨', MID, 'pair'),
    'sentimentBit_Actor_EnamoredBy_Target_LT_Family_StepRelative': ('romance_step', '의붓 친척인 {o}와 로맨스가 시작됨', MID, 'pair'),
    'mentorshipBit_Actor_IsMenteeOf_Target': ('mentee', '{o}의 제자가 됨', MID, 'pair'),
    'mentorshipBit_Actor_IsMentorOf_Target': ('mentor', '{o}의 스승이 됨', MID, 'pair'),
    'romantic_FirstKiss': ('kiss', '{o}와 첫 키스', MID, 'pair'),
    'romantic-HaveDoneWooHoo': ('woohoo', '{o}와 첫 관계', MID, 'pair'),
    'Khlas:Relationship_HadSexWith': ('woohoo', '{o}와 첫 관계', MID, 'pair'),   # WickedWhims 애니메이션 팩 쪽 표시
    'ShortTermBits_Arguments_HadArgument': ('fight', '{o}와 싸움', WEAK, 'day'),
    'lifeMilestoneBit_JustCaughtSimCheating': ('cheated_on', '{o}가 바람피운 걸 알게 됨', STRONG, 'day'),
    'lifeMilestoneBit_JustCaughtCheatingBySim': ('caught', '바람피우다 {o}에게 들킴', MID, 'day'),
    'romantic_Target_CheatedWith_Actor': ('affair', '{o}와 바람을 피움', MID, 'pair'),
    'romantic-Widow': ('widow', '배우자 {o}를 잃음', STRONG, 'pair'),
    'romantic-Widower': ('widow', '배우자 {o}를 잃음', STRONG, 'pair'),
    'romantic_Target_LeftTheAlterOf_Actor': ('jilted', '결혼식장에서 {o}에게 버림받음', STRONG, 'day'),
}
# 상호작용 결과로 받는 것: 이름 앞부분 → (실패할 때 [건 쪽, 받은 쪽], 성공할 때 [건 쪽, 받은 쪽])
ASKS = (
    ('mixer_social_AskToBeBoyfriend', (('ask_no', '{o}에게 연인이 되자고 했다가 거절당함', STRONG), ('ask_refuse', '연인이 되자는 {o}의 말을 거절함', MID)), None),
    ('mixer_social_AskToBeGirlfriend', (('ask_no', '{o}에게 연인이 되자고 했다가 거절당함', STRONG), ('ask_refuse', '연인이 되자는 {o}의 말을 거절함', MID)), None),
    ('mixer_social_Propose_targeted_romance', (('propose_no', '{o}에게 청혼했다가 거절당함', STRONG), ('propose_refuse', '{o}의 청혼을 거절함', MID)), None),
    ('mixer_social_AskToBeBestFriends', (('bff_no', '{o}에게 단짝이 되자고 했다가 거절당함', MID), None), None),
    ('mixer_social_BreakUp', None, ('dump', 'dumped')),
)
LIFE_FIRST = {'kiss': ('{o}와 인생 첫 키스', STRONG), 'woohoo': ('{o}와 인생 첫 관계', STRONG)}


# ---------- 폴더·파일 ----------
def _root():
    parts = os.path.abspath(__file__).replace('\\', '/').split('/')
    for i in range(len(parts) - 1, -1, -1):
        if parts[i].lower() == 'mods':
            return '/'.join(parts[:i])
    return os.path.expanduser('~')


def _dir():
    d = os.path.join(_root(), 'smsm_추억')
    os.makedirs(d, exist_ok=True)
    return d


def _err(where):
    try:
        with open(os.path.join(_dir(), '오류.txt'), 'a', encoding='utf-8') as f:
            f.write('---- %s  %s (v%s)\n%s\n' % (time.strftime('%Y-%m-%d %H:%M:%S'), where, VERSION, traceback.format_exc()))
    except Exception:
        pass


_SEEN = set()


def _log_new(kind, name):
    k = kind + ':' + name
    if k in _SEEN:
        return
    _SEEN.add(k)
    try:
        with open(os.path.join(_dir(), '기록_시험.txt'), 'a', encoding='utf-8') as f:
            f.write('%s  %s  %s\n' % (time.strftime('%Y-%m-%d %H:%M:%S'), kind, name))
    except Exception:
        pass


def _slot():
    try:
        return str(services.get_persistence_service().get_save_slot_proto_buff().slot_id)
    except Exception:
        return 'unknown'


_DATA = {'slot': None, 'sims': {}, 'snap': {}}   # 지금 보이는 모양 = 파일 + 아직 저장 안 된 새 추억
_PEND = []          # 저장 안 된 새 추억 [(sid, name, mem)]
_DROP = []          # 저장 안 된 지우기 [(sid, id)] — 모드가 스스로 바꾼 것(헤어짐 → 차임 등)
_SNAP = {'tick': 0}  # 가족 구성 기록을 마지막으로 바꾼 게임 시각
_META = {}          # 저장 안 된 심 정보 {sid: {'astart': {연령: 날}, 'pre': 1}}
_TRUST = {'snap': False}   # 불러온 가족 구성 기록이 지금 세이브 시점과 맞는지


def _path(slot):
    return os.path.join(_dir(), '%s.json' % slot)


def _tick_of(w):
    """날짜·시각 → tick (tick 없는 옛 추억, smsm에서 더한 추억용). 시각이 없으면 그날 0시"""
    try:
        day = int(w.get('day'))
    except Exception:
        return None
    mins = 0
    hm = w.get('hm')
    if hm:
        try:
            h, mi = str(hm).split(':')[:2]
            mins = int(h) * 60 + int(mi)
        except Exception:
            mins = 0
    return ((day - 1) * 1440 + mins) * TPM


def _mtick(m):
    t = m.get('tick')
    if isinstance(t, (int, float)):
        return t
    t = _tick_of(m.get('when') or {})
    return t if t is not None else 0


def _norm(d):
    d.setdefault('sims', {})
    d.setdefault('snap', {})
    for r in d['sims'].values():
        r.setdefault('mem', [])
        for m in r['mem']:
            if not m.get('id'):
                m['id'] = uuid.uuid4().hex[:12]
            if not isinstance(m.get('tick'), (int, float)):
                t = _tick_of(m.get('when') or {})
                if t is not None:
                    m['tick'] = t
    return d


def _read(slot):
    p = _path(slot)
    if slot and os.path.exists(p):
        try:
            with open(p, encoding='utf-8') as f:
                return _norm(json.load(f))
        except Exception:
            _err('read %s' % slot)
    return _norm({})


def _write(slot, d):
    d['slot'] = slot
    d['v'] = 4
    d['saved'] = time.strftime('%Y-%m-%d %H:%M:%S')
    p = _path(slot)
    with open(p + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(p + '.tmp', p)


def _tick():
    try:
        return int(services.time_service().sim_now.absolute_ticks())
    except Exception:
        return 0


def _load():
    if _DATA.get('slot') is None:
        reload_data(False)
    return _DATA


def _apply(d, pend, drop, meta=None):
    """파일 모양 d에 새 추억·지우기를 얹음 (smsm에서 지운 key는 건너뜀)"""
    for sid, x in (meta if meta is not None else _META).items():
        r = d['sims'].setdefault(sid, {'name': x.get('name', ''), 'mem': []})
        r.setdefault('mem', [])
        a = r.setdefault('astart', {})
        for k, v in (x.get('astart') or {}).items():
            a[k] = v                                   # 모드가 실제로 본 날짜가 이김
        if x.get('pre'):
            r['pre'] = 1
    for sid, did in drop:
        r = d['sims'].get(sid)
        if r:
            r['mem'] = [m for m in r['mem'] if m.get('id') != did]
    for sid, name, m in pend:
        r = d['sims'].setdefault(sid, {'name': name, 'mem': []})
        r.setdefault('mem', [])
        if not r.get('name') or not r.get('nfix'):
            r['name'] = name
        if any(x.get('id') == m['id'] for x in r['mem']):
            continue
        k = m.get('key')
        if k and (k in r.get('gone', []) or any(x.get('key') == k for x in r['mem'])):
            continue
        r['mem'].append(m)
    return d


def reload_data(keep_travel=True):
    """집을 불러올 때: 파일을 새로 읽고, 여행처럼 시간이 이어진 경우만 저장 안 된 추억을 남김"""
    s = _slot()
    now = _tick()
    if keep_travel and _DATA.get('slot') == s:
        pend = [x for x in _PEND if x[2].get('tick', 0) <= now]
        drop = list(_DROP) if len(pend) == len(_PEND) else []
        snap = _DATA.get('snap') if _SNAP['tick'] <= now else None
        meta = dict(_META) if len(pend) == len(_PEND) else {}
    else:
        pend, drop, snap, meta = [], [], None, {}
    f = _read(s)
    d = _apply(f, pend, drop, meta)
    if snap is not None:
        d['snap'] = snap
        _TRUST['snap'] = True                          # 여행처럼 시간이 이어짐 — 이번 판에서 본 그대로
    else:
        _SNAP['tick'] = 0
        # 파일을 저장한 게임 시각이 지금 불러온 시각과 같아야(같은 저장 시점) 가족 구성을 비교함.
        # 다르면(다른 세이브에서 넘어온 파일·옛 파일) 지금 모습을 새 기준으로만 삼음.
        at = f.get('at_tick')
        _TRUST['snap'] = isinstance(at, (int, float)) and abs(now - at) <= TPM * 10
    _PEND[:] = pend
    _DROP[:] = drop
    _META.clear()
    _META.update(meta)
    _DATA.clear()
    _DATA.update(d)
    _DATA['slot'] = s


def _mark_current(slot):
    """smsm이 '지금 세이브'를 알 수 있게: smsm_추억/지금.json = {slot, at}"""
    try:
        p = os.path.join(_dir(), '지금.json')
        with open(p + '.tmp', 'w', encoding='utf-8') as f:
            json.dump({'slot': str(slot), 'at': time.strftime('%Y-%m-%d %H:%M:%S')}, f, ensure_ascii=False)
        os.replace(p + '.tmp', p)
    except Exception:
        _err('mark_current')


def _live():
    """smsm '추억 창'용: 지금 고른 심과 아직 저장 안 한 추억 → smsm_추억/실시간.json (게임이 도는 동안 계속 고침)"""
    try:
        sel = None
        try:
            c = services.client_manager().get_first_client()
            a = c.active_sim_info if c else None
            sel = str(a.sim_id) if a is not None else None
        except Exception:
            pass
        out = {'slot': str(_DATA.get('slot')), 'at': time.strftime('%Y-%m-%d %H:%M:%S'), 't': int(time.time() * 1000),
               'sel': sel, 'pend': [{'s': x[0], 'n': x[1], 'm': x[2]} for x in _PEND],
               'drop': [list(x) for x in _DROP]}
        if sel:
            si = _si(sel)
            if si is not None:
                w = _when(si)
                out['now'] = {'day': w.get('day'), 'age': w.get('age'), 'aday': w.get('aday')}
                out['name'] = _name(si)
        p = os.path.join(_dir(), '실시간.json')
        with open(p + '.tmp', 'w', encoding='utf-8') as f:
            json.dump(out, f, ensure_ascii=False)
        os.replace(p + '.tmp', p)
    except Exception:
        _err('live')


def _stamp(d):
    """smsm이 날짜를 '게임 N일째'만으로 채울 수 있게: 계절 달력 기준점과 심마다 지금 연령"""
    try:
        now = services.time_service().sim_now
        day = int(now.absolute_days()) + 1
        ss = services.season_service()
        if ss is not None and ss.season is not None:
            ln = ss.season_content.length.in_days()
            order = ['SPRING', 'SUMMER', 'FALL', 'WINTER']
            nm = ss.season.name
            d['cal'] = {'len': int(ln), 'day': day, 'season': order.index(nm) if nm in order else 0,
                        'sday': int((now - ss.season_content.start_time).in_days()) + 1}
        for sid, r in d['sims'].items():
            si = _si(sid)
            if si is not None:
                w = _when(si)
                r['now'] = {'day': w.get('day'), 'age': w.get('age'), 'aday': w.get('aday')}
    except Exception:
        _err('stamp')


def commit(slot):
    """게임 저장이 끝났을 때 — 지금 파일에 새 추억을 합쳐 그 세이브 번호 파일로"""
    slot = str(slot)
    src = _DATA.get('slot')
    d = _apply(_read(src if src not in (None, 'unknown') else slot), list(_PEND), list(_DROP), dict(_META))
    d['snap'] = _DATA.get('snap') or d.get('snap') or {}
    d['at_tick'] = _tick()                             # 이 파일이 세이브의 어느 시점과 짝인지
    _stamp(d)
    _write(str(slot), d)
    _mark_current(slot)
    _PEND[:] = []
    _DROP[:] = []
    _META.clear()
    _TRUST['snap'] = True
    _DATA.clear()
    _DATA.update(d)
    _DATA['slot'] = str(slot)
    _live()


def _save():
    pass   # 0.4부터 파일은 게임 저장 때만 씀


SCRATCH = ('4294967295', '-1', 'unknown', 'None')


def _on_saved(r, save_game_data):
    """게임 저장이 끝났을 때. 0.4~0.9는 결과가 (결과, 이유) 묶음이라 성공을 못 알아봐서 한 번도 저장이 안 됐음"""
    res = r[0] if isinstance(r, tuple) and r else r
    txt = str(getattr(res, 'name', res)).upper()
    ok = not any(w in txt for w in ('FAIL', 'ERROR', 'LOCK', 'COOLDOWN', 'CANCEL'))
    slot = None
    try:
        sd = getattr(save_game_data, 'slot_id', None)
        if sd is not None and str(sd) not in SCRATCH + ('0',):
            slot = str(sd)
    except Exception:
        pass
    if slot is None:                                   # 슬롯 0 = 게임이 따로 하는 보조 저장(바로 뒤에 한 번 더 옴) → 건너뜀
        slot = _slot()
        if slot == '0':
            slot = '4294967295'
    try:
        with open(os.path.join(_dir(), '저장기록.txt'), 'a', encoding='utf-8') as f:
            f.write('%s  결과=%s  슬롯=%s  저장 전 추억=%d  %s\n' % (time.strftime('%Y-%m-%d %H:%M:%S'), txt[:60], slot, len(_PEND),
                                                          '기록함' if ok and slot not in SCRATCH else '건너뜀'))
    except Exception:
        pass
    if ok and slot not in SCRATCH:
        commit(slot)


def _forget(sid, pred):
    """모드가 스스로 추억을 지울 때 (저장 전이면 그냥 빼고, 저장된 것이면 저장 때 지움)"""
    r = _DATA['sims'].get(sid)
    if not r:
        return
    keep = []
    for m in r['mem']:
        if pred(m):
            if any(x[2] is m for x in _PEND):
                _PEND[:] = [x for x in _PEND if x[2] is not m]
            else:
                _DROP.append((sid, m['id']))
        else:
            keep.append(m)
    r['mem'] = keep
    _live()


# ---------- 날짜 ----------
def _set_astart(si, age, day):
    sid = str(si.sim_id)
    x = _META.setdefault(sid, {'name': _name(si)})
    x.setdefault('astart', {})[str(age)] = int(day)
    r = _DATA.get('sims', {}).get(sid)
    if r is not None:
        r.setdefault('astart', {})[str(age)] = int(day)


def _age_start(si):
    """지금 연령이 된 게임 날짜. 모드가 본 날짜가 있으면 그것, 없으면 게임의 나이 진행값으로 거꾸로 셈(한 번 정하면 고정)"""
    sid, age = str(si.sim_id), str(int(si.age))
    x = (_META.get(sid) or {}).get('astart', {}).get(age)
    if x is None:
        r = _DATA.get('sims', {}).get(sid)
        x = (r or {}).get('astart', {}).get(age)
    if x is not None:
        return int(x)
    now_f = services.time_service().sim_now.absolute_ticks() / TPD
    start = int(math.floor(now_f - float(si.age_progress))) + 1
    if _played(si):
        _set_astart(si, age, start)
    return start


def _cal_of(day):
    """게임 날짜 → 계절·계절 몇 일·연차 (지금 계절 달력 기준으로 거꾸로·앞으로 셈)"""
    try:
        ss = services.season_service()
        if ss is None or ss.season is None:
            return {}
        now = services.time_service().sim_now
        ln = int(ss.season_content.length.in_days())
        if ln <= 0:
            return {}
        order = ['SPRING', 'SUMMER', 'FALL', 'WINTER']
        today = int(now.absolute_days()) + 1
        si_now = order.index(ss.season.name) if ss.season.name in order else 0
        sday_now = int((now - ss.season_content.start_time).in_days()) + 1
        year_now = int(now.absolute_days() // (ln * 4)) + 1
        pos_now = (year_now - 1) * ln * 4 + si_now * ln + (sday_now - 1)   # 1년차 봄 1일 = 0
        pos = pos_now + (int(day) - today)
        y, rem = divmod(pos, ln * 4)
        s, sd = divmod(rem, ln)
        return {'season': SEASON_KO.get(order[s], order[s]), 'sday': sd + 1, 'year': y + 1}
    except Exception:
        return {}


def _when(si):
    w = {}
    try:
        now = services.time_service().sim_now
        w['day'] = int(now.absolute_days()) + 1
        w['hm'] = '%02d:%02d' % (now.hour(), now.minute())
        try:
            ss = services.season_service()
            if ss is not None and ss.season is not None:
                w['season'] = SEASON_KO.get(ss.season.name, ss.season.name)
                w['sday'] = int((now - ss.season_content.start_time).in_days()) + 1
                ln = ss.season_content.length.in_days()
                if ln > 0:
                    w['year'] = int(now.absolute_days() // (ln * 4)) + 1
        except Exception:
            pass
        if si is not None:
            w['age'] = AGE_KO.get(int(si.age), str(si.age))
            try:
                w['aday'] = max(1, w['day'] - _age_start(si) + 1)   # 그 연령이 된 날 = 1일차
            except Exception:
                pass
    except Exception:
        _err('when')
    return w


def _when_text(w):
    a = []
    if 'season' in w and w.get('year', 1) >= 1:
        a.append('%s%s %d일' % ('%d년차 ' % w['year'] if 'year' in w else '', w['season'], w.get('sday', 0)))
    if 'day' in w:
        a.append('게임 %d일째' % w['day'] if w['day'] >= 1 else '게임 시작 %d일 전' % (1 - w['day']))
    if 'age' in w:
        a.append('%s %s일째' % (w['age'], w.get('aday', '?')))
    return ' · '.join(a) + ((' ' + w['hm']) if 'hm' in w else '')


# ---------- 심 ----------
def _si(sid):
    try:
        return services.sim_info_manager().get(int(sid)) if sid else None
    except Exception:
        return None


def _name(si):
    try:
        return ('%s %s' % (si.last_name, si.first_name)).strip()
    except Exception:
        return '?'


def _female(si):
    try:
        return bool(si.is_female)
    except Exception:
        return False


def _played(si):
    try:
        if si is None:
            return False
        hh = si.household
        if hh is not None and hh.is_played_household:
            return True
        return not si.is_npc
    except Exception:
        return False


def _ids(gen):
    try:
        return [int(x) for x in gen]
    except Exception:
        return []


def _parents(si):
    return _ids(si.genealogy.get_parent_sim_ids_gen()) if si else []


def _children(si):
    return _ids(si.genealogy.get_children_sim_ids_gen()) if si else []


def _siblings(si):
    return _ids(si.genealogy.get_siblings_sim_ids_gen()) if si else []


def _relation(me, other):
    """other가 me에게 누구인지 (3촌까지). 모르면 None"""
    oid = int(other.sim_id)
    ps = _parents(me)
    if oid in ps:
        return '어머니' if _female(other) else '아버지'
    if oid in _children(me):
        return '딸' if _female(other) else '아들'
    if oid in _siblings(me):
        return '자매' if _female(other) else '형제'
    for p in ps:
        if oid in _parents(_si(p)):
            return '할머니' if _female(other) else '할아버지'
    for c in _children(me):
        if oid in _children(_si(c)):
            return '손녀' if _female(other) else '손자'
    for p in ps:
        ps_ = _si(p)
        if oid in _siblings(ps_):
            if _female(ps_):
                return '이모' if _female(other) else '외삼촌'
            return '고모' if _female(other) else '삼촌'
    for s in _siblings(me):
        if oid in _children(_si(s)):
            return '조카'
    return None


# ---------- 기록 ----------
_LIVE = [False]


def _rec(si):
    d = _load()
    r = d['sims'].setdefault(str(si.sim_id), {'name': _name(si), 'mem': []})
    if not r.get('nfix'):
        r['name'] = _name(si)
    return r


# ---------- 아이콘 ----------
# 기본(sscc 「추억 연결」 표의 첫 후보) — smsm_공용/아이콘/연결.json에서 고른 것이 이김
ICON_DEF = {"born_home": "99ebd3c4d1ac0a61", "born_hospital": "1572ce132c261c66", "age_toddler": "a1847ddf19ea3be8", "age_child": "ca10865f1fddbf3e", "age_teen": "d435cebaf36bc698", "age_ya": "be62795c4c1d04ac", "age_adult": "810e3a4d4bf15fbc", "age_elder": "566c5f2e67902290", "adopted": "ec4e093cb1550b35", "adopt": "b28c1e1696e2b57b", "pregnant": "4b5e23d510bc76f9", "pregnant_science": "b28c1e1696e2b57b", "child_born": "b28c1e1696e2b57b", "child_science": "b28c1e1696e2b57b", "sibling_born": "b28c1e1696e2b57b", "family_died": "32ff5633a557d8ed", "died": "22e281de88774eea", "p_marry": "a8040c17812c7c52", "p_divorce": "b97a363277bb5a96", "mate_in": "7d35e9c0d2b2e8b2", "move": "66a318b404dac312", "friend": "1938d6109bf1d45d", "bff": "5ea9ca81f19f4512", "love": "a87ed788d64cc2e2", "lover": "eb2eab5f7ac07a3f", "kiss": "27b68971f89133b4", "woohoo": "ef4e01230212303b", "engage": "f9de31eb7b5b5355", "marry": "a8040c17812c7c52", "divorce": "b97a363277bb5a96", "dumped": "8d3755a6d8c7a214", "dump": "4bca5cfc8266136b", "fight": "e8f814877d6a4718", "cheated_on": "b884b5dca15256c0", "affair": "2f2bd79266c50add", "widow": "9c5c85632381a8d5", "jilted": "855edd78700cfbbd", "ask_no": "1ca2fbb4c391c212", "propose_no": "91450a56c205a13c", "ask_refuse": "91450a56c205a13c", "money": "f40c409f759555db", "masterwork": "ba6940722d1ed2f6", "dynasty": "3c61541ddeb06b65", "sibling_adopted": "910cf1185f2afbe0", "grandchild_born": "b28c1e1696e2b57b", "nephew_born": "b28c1e1696e2b57b", "mate_out": "7d35e9c0d2b2e8b2", "propose_refuse": "91450a56c205a13c", "bff_no": "1ca2fbb4c391c212", "caught": "2f2bd79266c50add", "p_remarry": "a8040c17812c7c52", "crush": "b505f69d87361710", "hurt_deep": "8c6272e56e16b359", "grudge": "eec6b0c554e68823", "romance_inlaw": "1b724241319d8279", "romance_step": "0cb6add8e65c1786", "mentee": "13cf7437c9954722", "mentor": "13cf7437c9954722", "age_infant": "037d3ac5fd4264a8", "job": "bfe893508b16b25c", "school": "52901024c1b28b59", "univ": "bc25135ef974f4c1", "asp_set": "f97409a4620954e2", "asp_change": "f97409a4620954e2", "grow_trait": "7fdf41d5e03bf989"}
_ICO = {'map': {}, 'ms': {}, 'id': {}, 'have': set(), 'at': 0, 'ko': {}, 'nm': {}}
_RULES = {'at': None, 'mode': 'default', 'idx': {}, 'buff': False}   # 추억설정.json
AGE_ICONS = {'age_infant': ('037d3ac5fd4264a8', '30f0846c783606f9'), 'age_toddler': ('a1847ddf19ea3be8', 'ca10865f1fddbf3e')}


def _icons_load():
    try:
        d = os.path.join(os.path.dirname(_root()), 'smsm_공용', '아이콘')
        p = os.path.join(d, '아이콘.json')
        if os.path.exists(p) and os.path.getmtime(p) != _ICO['at']:
            with open(p, encoding='utf-8') as f:
                L = json.load(f).get('list', [])
            _ICO['ms'] = {r['n']: r['i'] for r in L if r.get('g') == 'developmental_milestone'}
            _ICO['id'] = {str(r.get('id')): r['i'] for r in L if r.get('id')}
            _ICO['have'] = set(r['i'] for r in L)
            _ICO['ko'] = {'%s|%s' % (r.get('g'), r.get('n')): r.get('ko') or '' for r in L}
            _ICO['nm'] = {'%s|%s' % (r.get('g'), r.get('n')): r['i'] for r in L}
            _ICO['at'] = os.path.getmtime(p)
        p = os.path.join(d, '연결.json')
        if os.path.exists(p):
            with open(p, encoding='utf-8') as f:
                _ICO['map'] = json.load(f).get('map', {})
    except Exception:
        _err('icons_load')
    _rules_load()


def _rules_load():
    """smsm_공용/추억설정.json — 바뀌었을 때만 다시 읽음. mems가 있으면 그 목록대로만 남김"""
    try:
        p = os.path.join(os.path.dirname(_root()), 'smsm_공용', '추억설정.json')
        if not os.path.exists(p):
            _RULES.update(at=None, mode='default', idx={}, buff=False)
            return
        t = os.path.getmtime(p)
        if t == _RULES['at']:
            return
        with open(p, encoding='utf-8') as f:
            d = json.load(f)
        mems = d.get('mems')
        idx = {}
        if isinstance(mems, list):
            for M in mems:
                if not isinstance(M, dict) or M.get('on') is False:
                    continue
                for k in M.get('src') or []:
                    idx.setdefault(k, []).append(M)
        _RULES.update(at=t, mode='mems' if isinstance(mems, list) else 'default', idx=idx,
                      buff=any(k.startswith('buff:') for k in idx))
    except Exception:
        _err('rules_load')


def _wants(src):
    """만든 추억 목록에 이 사건이 들어 있나 (목록 모드일 때만 참)"""
    return _RULES.get('mode') == 'mems' and src in _RULES.get('idx', {})


SPECIES_KO = {'HUMAN': '사람', 'DOG': '강아지', 'SMALLDOG': '강아지', 'CAT': '고양이', 'HORSE': '말', 'FOX': '여우'}


def _species_ko(x):
    try:
        n = getattr(x.species, 'name', str(x.species))
        return SPECIES_KO.get(n, n.lower())
    except Exception:
        return ''


GROUP_OF = {'ms': 'developmental_milestone', 'bit': 'relbit', 'buff': 'buff', 'trait': 'trait'}


def _gname(rk):
    """규칙 열쇠 → 게임 한국어 이름 (아이콘.json)"""
    try:
        a, n = rk.split(':', 1)
        return _ICO['ko'].get('%s|%s' % (GROUP_OF.get(a, a), n)) or ''
    except Exception:
        return ''


def _gicon(rk):
    try:
        a, n = rk.split(':', 1)
        return _ICO['nm'].get('%s|%s' % (GROUP_OF.get(a, a), n))
    except Exception:
        return None


def rule(rk):
    return {}          # 0.17 규칙(rules)은 0.18부터 쓰지 않음 — sscc가 mems로 옮겨 줌


def _pick(*cands):
    """뽑아 둔 그림 중 있는 것 먼저"""
    c = [x for x in cands if x]
    for x in c:
        if not _ICO['have'] or x in _ICO['have']:
            return x
    return c[0] if c else None


def icon_for(kind, ref=None):
    ref = ref or {}
    if ref.get('track') is not None and str(ref['track']) in _ICO['id']:      # 직업은 직업군 아이콘
        return _ICO['id'][str(ref['track'])]
    if ref.get('ms') and ref['ms'] in _ICO['ms']:
        return _ICO['ms'][ref['ms']]
    if _ICO['map'].get(kind):
        return _ICO['map'][kind]
    for k in ('skill', 'track', 'asp', 'career'):
        v = ref.get(k)
        if v is not None and str(v) in _ICO['id']:
            return _ICO['id'][str(v)]
    return ICON_DEF.get(kind)


def _josa(name, a, b):
    """받침 있으면 a(과·을·이·은), 없으면 b(와·를·가·는)"""
    try:
        c = ord(name.strip()[-1])
        if 0xAC00 <= c <= 0xD7A3:
            return a if (c - 0xAC00) % 28 else b
    except Exception:
        pass
    return b


def _fill(text, oname):
    if '{o}' not in text:
        return text
    i = text.index('{o}') + 3
    nxt = text[i:i + 1]
    pairs = {'와': ('과', '와'), '를': ('을', '를'), '가': ('이', '가'), '는': ('은', '는')}
    if nxt in pairs:
        text = text[:i] + _josa(oname, *pairs[nxt]) + text[i + 1:]
    return text.replace('{o}', oname)


def add_memory(si, kind, text, power, other=None, once=None, notify=True, ref=None, ic=None, ic2=None, at=None, rk=None, parts=None):
    """once: 'pair' 같은 상대와 한 번 · 'day' 같은 상대와 하루 한 번 · 'ever' 평생 한 번 · 그 밖의 글이면 그 열쇠로 한 번
    at: (when, tick) — 사건이 실제로 일어난 시각을 미리 잡아 둔 경우(나이 먹기·추정 추억)
    rk: 사건 열쇠(ms:·bit:·buff:·trait:) — 없으면 kind:<종류>
    추억설정에 만든 추억 목록(mems)이 있으면 그 사건이 든 추억마다 하나씩 남기고, 목록에 없으면 남기지 않음"""
    if not _played(si):
        return False
    if _RULES.get('mode') == 'mems':
        Ms = _RULES['idx'].get(rk or 'kind:' + kind) or []
        res = False
        for M in Ms:
            res = _add_one(si, kind, text, power, other, once, notify, ref, ic, ic2, at, rk, M, parts) or res
        return res
    return _add_one(si, kind, text, power, other, once, notify, ref, ic, ic2, at, rk, None, parts)


JPAIR = {'이': ('이', '가'), '가': ('이', '가'), '을': ('을', '를'), '를': ('을', '를'), '은': ('은', '는'), '는': ('은', '는'),
         '와': ('과', '와'), '과': ('과', '와'), '으로': ('으로', '로'), '로': ('으로', '로')}


def _jfix(ch, j):
    """앞 글자 받침에 맞는 조사"""
    a, b = JPAIR[j]
    o = ord(ch)
    if not 0xAC00 <= o <= 0xD7A3:
        return j
    jong = (o - 0xAC00) % 28
    if j in ('으로', '로'):
        return b if jong in (0, 8) else a          # 받침 없거나 ㄹ이면 '로'
    return a if jong else b


# 경우에 따라 갈리는 말 (sscc에서 바꿀 수 있음) — 사건이 ('case', 열쇠)로 넘김
CASE_DEF = {
    '생일': {'party': '생일을 축하함', 'forgot': '잊혀진 생일'},
    '직업변화': {'start': '일을 시작함', 'parttime': '첫 아르바이트를 시작함', 'promote1': '처음 승진함', 'promote': '승진함',
              'quit': '일을 그만둠', 'fired': '일에서 해고당함', 'laidoff': '일에서 정리 해고당함', 'retire': '일에서 은퇴함',
              'top': '일에서 정상에 오름', 'demote': '일에서 강등됨'},
}


def _mtext(M, si, base, other, src=None, parts=None):
    """만든 추억의 문구 — 사건별 문구 > 추억 문구 > {기본}, 그 안의 {조각}을 채움"""
    cases = M.get('cases') or {}
    vals = {}
    for k, v in (parts or {}).items():
        if isinstance(v, tuple):
            d = CASE_DEF.get(k, {}).get(v[1], '')
            c = (cases.get(k) or {}).get(v[1])
            if c and d and d in base:
                base = base.replace(d, c)              # {기본} 안의 말도 바꿔 줌
            vals[k] = c if c is not None else d
        else:
            vals[k] = '' if v is None else str(v)
    t = (M.get('per') or {}).get(src) or M.get('text') or '{기본}'
    vals['나'] = _name(si)
    vals['상대종류'] = _species_ko(other) if other is not None else ''
    # 괄호 안 조각이 모두 비면 괄호째 뺌: '({단계}단계)' → ''
    def grp(mm):
        toks = re.findall(r'\{([^{}]+)\}', mm.group(1))
        toks = [x for x in toks if x not in ('기본', 'o', '상대')]
        return '' if toks and all(not vals.get(x) for x in toks) else mm.group(0)
    t = re.sub(r'\(([^()]*)\)', grp, t)
    t = t.replace('{기본}', base)
    for k, v in vals.items():                     # 조각 뒤 조사를 받침에 맞춤: {나이}가 → 청년이
        t = t.replace('{%s}' % k, v + '\x01' if v else '')
    t = re.sub('(.)\x01(이|가|을|를|은|는|와|과|으로|로)(?=[\\s·,)\\]—]|$)', lambda mm: mm.group(1) + _jfix(mm.group(1), mm.group(2)), t)
    t = t.replace('\x01', '')
    t = t.replace('{상대}', '\x00')
    t = re.sub(r'\{(?!o\})[^{}]*\}', '', t)            # 이 사건에 없는 조각은 비움
    t = t.replace('\x00', '{o}').replace('()', '').replace('( )', '')
    t = re.sub(r'^\s*(의|이|가|을|를|은|는|와|과|으로|로)\s+', '', t)      # 앞 조각이 비어서 남은 조사
    t = ' '.join(t.split())
    for a in (' ·', ' —', ' -', ','):
        if t.endswith(a):
            t = t[:-len(a)].rstrip()
    return t.replace('· ·', '·')


def _add_one(si, kind, text, power, other, once, notify, ref, ic, ic2, at, rk, M, parts=None):
    r = _rec(si)
    w = dict(at[0]) if at else _when(si)
    oid = str(other.sim_id) if other is not None else ''
    if M is not None:
        text = _mtext(M, si, text, other, rk or 'kind:' + kind, parts)
        if M.get('p') in (1, 2, 3):
            power = M['p']
        if M.get('ic'):
            ic = M['ic']
    key = None
    kb = rk if rk and not (rk.startswith('bit:') and rk[4:] in BITS) else kind   # 원래 있던 관계 표시는 예전 열쇠 그대로
    mo = (M or {}).get('once')
    if mo:                                    # 만든 추억이 정한 횟수 — 묶은 사건끼리 같이 셈
        mk = 'mem:' + str(M.get('id'))
        if mo == 'each':
            key = None
        elif mo == 'pair':
            key = '%s:%s' % (mk, oid)
        elif mo == 'day':
            key = '%s:%s' % (mk, w.get('day'))
        else:
            key = mk
    elif once == 'pair':
        key = '%s:%s' % (kb, oid)
    elif once == 'day':
        key = '%s:%s:%s' % (kb, oid, w.get('day'))
    elif once == 'ever':
        key = kb
    elif once:
        key = once
    shared = M is not None and (len(M.get('src') or []) > 1 or len(_RULES['idx'].get(rk or 'kind:' + kind) or []) > 1)
    if shared and key and not mo:
        key = 'mem:%s|%s' % (M.get('id'), key)            # 묶은 추억은 그 추억 안에서만 셈
    if key and (key in r.get('gone', []) or any(m.get('key') == key for m in r['mem'])):
        return False
    if M is not None and len(M.get('src') or []) > 1 and mo != 'each':   # 묶은 사건이 같은 날 한꺼번에 오면 하나만
        for x in r['mem']:
            if x.get('mem') == M.get('id') and x.get('when', {}).get('day') == w.get('day') and \
                    (not oid or not x.get('other') or x.get('other') == oid):
                return False
    if kind == 'breakup' and other is not None:                  # 상호작용에서 먼저 '차임·찼음'을 받았으면 그걸로
        for x in r['mem']:
            if x.get('kind') in ('dump', 'dumped') and x.get('other') == oid and x.get('when', {}).get('day') == w.get('day'):
                return False
    named = '{o}' in text
    if named:
        text = _fill(text, _name(other) if other is not None else '누군가')
    m = {'id': uuid.uuid4().hex[:12], 'kind': kind, 'text': text, 'p': power, 'when': w,
         'tick': at[1] if at else _tick(), 't': round(time.time())}
    if w.get('est'):
        m['est'] = 1
    if named:
        m['named'] = 1
    if other is not None:
        m['other'] = oid
        m['oname'] = _name(other)
        try:
            m['ospec'] = _species_ko(other)
        except Exception:
            pass
    if key:
        m['key'] = key
    if rk:
        m['ev'] = rk                             # 어떤 게임 사건에서 왔는지 (src는 smsm이 'smsm'으로 씀)
    if M is not None:
        m['mem'] = M.get('id')
        who = M.get('who') or {'me': 'me'}.get(M.get('pic'))      # 작은 인물 사진: 상대(기본)·나·없음
        if who in ('me', 'none'):
            m['who'] = who
    if ref:
        m['ref'] = {a: b for a, b in ref.items() if b is not None}
    if ic:                                   # 사건이 정한 아이콘(직업군·나이·죽음 원인 등) — 연결표보다 먼저
        m['ic'] = ic
        m['icf'] = 1
    else:
        ic = icon_for(kind, m.get('ref'))
        if ic:
            m['ic'] = ic
    if ic2:                                  # 작은 배지 (취직·해고 같은 사건 아이콘)
        m['ic2'] = ic2
    r['mem'].append(m)
    _PEND.append((str(si.sim_id), r['name'], m))
    if notify and power >= MID:
        pp = si if m.get('who') == 'me' else None if m.get('who') == 'none' else other    # 큰 그림은 늘 아이콘, 인물은 작게
        _notify('추억', '%s · %s%s' % (_name(si), text, (' — ' + m['oname']) if 'oname' in m and not named else ''), ic, pp, None)
    _live()
    return m


def _has_kind(si, kind):
    r = _load()['sims'].get(str(si.sim_id))
    return bool(r and any(m.get('kind') == kind for m in r['mem']))


def _notify(title, text, ic=None, other=None, face=None):
    try:
        from ui.ui_dialog_notification import UiDialogNotification
        client = services.client_manager().get_first_client()
        owner = client.active_sim if client else None
        kw = dict(text=lambda *a, **k: LocalizationHelperTuning.get_raw_text(text),
                  title=lambda *a, **k: LocalizationHelperTuning.get_raw_text(title))
        extra = {}
        try:
            from distributor.shared_messages import IconInfoData
            if face is not None:                         # 프로필 사진으로 고른 추억
                fo = face.get_sim_instance() if hasattr(face, 'get_sim_instance') else face
                extra['icon'] = lambda *a, **k: IconInfoData(obj_instance=fo or face)
            elif ic:
                key = sims4.resources.get_resource_key(int(ic, 16), sims4.resources.Types.PNG)
                extra['icon'] = lambda *a, **k: IconInfoData(icon_resource=key)
            if other is not None and face is not other:
                extra['secondary_icon'] = lambda *a, **k: IconInfoData(obj_instance=other)
        except Exception:
            extra = {}
        try:
            n = UiDialogNotification.TunableFactory().default(owner, **kw, **extra)
            n.show_dialog()
        except Exception:
            n = UiDialogNotification.TunableFactory().default(owner, **kw)    # 아이콘 없이라도
            n.show_dialog()
    except Exception:
        _err('notify')


# ---------- 관계 ----------
def on_bit(si, bname, other):
    info = BITS.get(bname)
    if info is None and _wants('bit:' + bname):        # 추억모드 만들기에서 더한 관계 표시
        add_memory(si, 'rel', '{o} · ' + (_gname('bit:' + bname) or bname), MID, other, once='pair',
                   ic=_gicon('bit:' + bname), rk='bit:' + bname)
        return
    if info is None:
        low = bname.lower()
        if ('cheat' in low or 'woohoo' in low or 'sex' in low or 'romantic' in low or 'ww_' in low or 'reject' in low) and not low.startswith('romanticcombo'):
            _log_new('관계 표시', bname)
        return
    kind, text, power, once = info
    if kind in LIFE_FIRST and not _has_kind(si, kind):
        text, power = LIFE_FIRST[kind]          # 그 심의 인생 첫 번째
    add_memory(si, kind, text, power, other, once=once, rk='bit:' + bname)
    if kind in ('marry', 'divorce'):
        _parents_event(si, other, kind)


def _parents_event(parent, partner, kind):
    """부모의 결혼·이혼·재혼을 그 자녀(플레이 심)에게"""
    if partner is None:
        return
    pair = '-'.join(sorted([str(parent.sim_id), str(partner.sim_id)]))
    for cid in _children(parent):
        c = _si(cid)
        if not _played(c) or c is partner:
            continue
        both = int(partner.sim_id) in _parents(c)
        rel = '어머니' if _female(parent) else '아버지'
        if kind == 'marry':
            if both:
                add_memory(c, 'p_marry', '부모님이 결혼함', STRONG, None, once='p_marry:' + pair)
            else:
                add_memory(c, 'p_remarry', '%s가 {o}와 재혼함' % rel, STRONG, partner, once='p_remarry:' + pair, parts={'부모': rel})
        else:
            if both:
                add_memory(c, 'p_divorce', '부모님이 이혼함', STRONG, None, once='p_divorce:' + pair)
            else:
                add_memory(c, 'p_divorce', '%s가 {o}와 이혼함' % rel, MID, partner, once='p_divorce:' + pair, parts={'부모': rel})


# ---------- 출생·임신·죽음 ----------
def _pnames(child, extra=None):
    """부모 이름 — 가계도의 부모 모두(없으면 extra), 나이 많은 순으로 ' · '"""
    try:
        ps = []
        for x in _parents(child):
            p = _si(x)
            if p is not None and all(str(p.sim_id) != str(q.sim_id) for q in ps):
                ps.append(p)
        for p in (extra or []):
            if p is not None and all(str(p.sim_id) != str(q.sim_id) for q in ps):
                ps.append(p)
        def old(p):
            try:
                return (AGE_ORDER.index(int(p.age)), float(p.age_progress))
            except Exception:
                return (-1, 0.0)
        ps.sort(key=old, reverse=True)
        return ' · '.join(_name(p) for p in ps)
    except Exception:
        _err('pnames')
        return ''


def _born_hospital(baby):
    """병원 출생 이정표가 오면 '집에서 태어남'을 '병원에서 태어남'으로"""
    r = _load()['sims'].get(str(baby.sim_id))
    for m in (r['mem'] if r else []):
        if m.get('kind') == 'born_home':
            m2 = dict(m, kind='born_hospital', text=m['text'].replace('집에서 태어남', '병원에서 태어남'), id=uuid.uuid4().hex[:12])
            ic = icon_for('born_hospital', {'ms': 'infantMilestones_Generic_BirthAtHospital'})
            if ic:
                m2['ic'] = ic
            _forget(str(baby.sim_id), lambda x: x is m)
            r['mem'].append(m2)
            _PEND.append((str(baby.sim_id), r['name'], m2))
            return
    pn = _pnames(baby)
    add_memory(baby, 'born_hospital', '병원에서 태어남' + (' (부모: %s)' % pn if pn else ''), STRONG, None, once='born', notify=False,
               parts={'부모': pn})


def on_born(parent, babies):
    sci = None                                   # 쌍둥이도 같이 — 처음 한 번만 판별
    for b in babies:
        if b is None:
            continue
        ps = [_si(x) for x in _parents(b)] or [parent]
        pn = _pnames(b) or _pnames(b, [parent])
        if sci is None:
            sci = {str(p.sim_id) for p in ps if p is not None and _science_fix(p)}
        add_memory(b, 'born_home', '집에서 태어남' + (' (부모: %s)' % pn if pn else ''), STRONG, None, once='born', notify=False,
                   parts={'부모': pn})
        done = set()
        for p in ps:
            if p is None:
                continue
            if int(p.sim_id) not in done:
                done.add(int(p.sim_id))
                if str(p.sim_id) in sci:
                    add_memory(p, 'child_science', '과학의 힘으로 아이 {o}를 얻음', STRONG, b, once='child_born:%s' % b.sim_id,
                               ref={'science': 1})
                else:
                    add_memory(p, 'child_born', '아이 {o}가 태어남', STRONG, b, once='child_born:%s' % b.sim_id)
            for gp in _parents(p):                               # 조부모 → 손주
                g = _si(gp)
                if g is not None and gp not in done:
                    done.add(gp)
                    add_memory(g, 'grandchild_born', '손주 {o}가 태어남', MID, b, once='gc_born:%s' % b.sim_id)
            for sb in _siblings(p):                              # 부모의 형제자매 → 조카
                s = _si(sb)
                if s is not None and sb not in done:
                    done.add(sb)
                    add_memory(s, 'nephew_born', '조카 {o}가 태어남', MID, b, once='nb:%s' % b.sim_id)
        bp = set(_parents(b))
        for p in ps:                                             # 형제자매
            if p is None:
                continue
            for cid in _children(p):
                c = _si(cid)
                if c is None or cid == int(b.sim_id) or cid in done or int(c.age) in (1, 128):
                    continue
                cp = set(_parents(c))
                if cp == bp:
                    t = '동생 {o}가 태어남'
                elif _female(p):
                    t = '동생 {o}가 태어남 (이부)'
                else:
                    t = '동생 {o}가 태어남 (이복)'
                done.add(cid)
                add_memory(c, 'sibling_born', t, STRONG, b, once='sb:%s' % b.sim_id)


def on_adopted(parent, child):
    if child is None:
        return
    ps = [_si(x) for x in _parents(child)] or [parent]
    if parent is not None and parent not in ps:
        ps.append(parent)
    pn = _pnames(child, [parent])
    add_memory(child, 'adopted', '입양됨' + (' (부모: %s)' % pn if pn else ''), STRONG, None, once='adopted', parts={'부모': pn})
    try:
        _prehistory(child)                              # 입양 전 삶(태어남·연령)을 추정으로
    except Exception:
        _err('prehistory adopted')
    done = set()
    for p in ps:
        if p is None or int(p.sim_id) in done:
            continue
        done.add(int(p.sim_id))
        add_memory(p, 'adopt', '아이 {o}를 입양함', STRONG, child, once='adopt:%s' % child.sim_id)
        for cid in _children(p):
            c = _si(cid)
            if c is None or cid == int(child.sim_id) or cid in done:
                continue
            done.add(cid)
            add_memory(c, 'sibling_adopted', '입양으로 형제자매 {o}가 생김', MID, child, once='sa:%s' % child.sim_id)


def on_interaction(si, inter):
    try:
        nm = inter.affordance.__name__
    except Exception:
        return
    low = nm.lower()
    if 'blowoutcandles' in low or low.startswith('birthdaycake_celebrate') or 'paired_birthdaycake' in low:
        if 'react' not in low:
            on_candle(si)
        return
    if not nm.startswith('mixer_social_'):
        return
    for pre, fail, ok in ASKS:
        if not nm.startswith(pre):
            continue
        res = str(getattr(inter, 'global_outcome_result', ''))
        tgt = getattr(inter, 'target', None)
        other = getattr(tgt, 'sim_info', None)
        if other is None:
            return
        if 'FAIL' in res and fail:
            a, b = fail
            add_memory(si, a[0], a[1], a[2], other, once='day')
            if b:
                add_memory(other, b[0], b[1], b[2], si, once='day')
        elif 'SUCCESS' in res and ok:
            add_memory(si, ok[0], '{o}를 차버림', STRONG, other, once='day')
            add_memory(other, ok[1], '{o}에게 차임', STRONG, si, once='day')
            d = _when(None).get('day')
            for x, y in ((si, other), (other, si)):                 # 먼저 들어간 '헤어짐'은 지움
                yid = str(y.sim_id)
                _forget(str(x.sim_id), lambda m: m.get('kind') == 'breakup' and m.get('other') == yid and m.get('when', {}).get('day') == d)
        return


def _ref(x):
    try:
        return int(x.guid64)
    except Exception:
        return None


def _short(x):
    n = getattr(x, '__name__', None) or type(x).__name__
    for p in ('career_Adult_', 'career_Teen_', 'career_Child_', 'careers_Adult_', 'career_', 'statistic_Skill_',
              'AdultMajor_', 'AdultMinor_', 'Child_', 'Toddler_', 'Skill_'):
        if n.startswith(p):
            n = n[len(p):]
    return n


def on_skill(si, skill, level):
    try:
        if skill is None or level is None:
            return
        nm = getattr(skill, '__name__', '') or type(skill).__name__
        if 'Hidden' in nm or 'Horse' in nm or 'Retail' in nm:
            return
        top = getattr(skill, 'max_level', None)
        if top is None or int(level) < int(top):
            return
        k = _short(skill)
        g = _ref(skill)
        ko = SKILL_KO.get(k, k)
        if 'Toddler' in nm:
            text = '유아 기술 %s 최고 레벨' % ko
        elif nm.startswith('statistic_Skill_Child') or k in ('Creativity', 'Mental', 'Motor', 'Social'):
            text = '어린이 기술 %s 최고 레벨' % ko
        else:
            text = '%s 기술 최고 레벨' % ko
        add_memory(si, 'skill', text, MID, None, once='skill:' + nm, ref={'skill': g}, parts={'기술': ko},
                   ic=_ICO['id'].get(str(g)))
    except Exception:
        _err('skill')


def _cname(c):
    n = getattr(c, '__name__', None) or type(c).__name__
    return n, CAREER_KO.get(n, _short(c))


def _ccat(c):
    try:
        return str(getattr(c.career_category, 'name', c.career_category))
    except Exception:
        return ''


def _cinfo(c):
    """직업 객체 → (이름, 한국어, 직업군 번호, 직업 번호, 분류)"""
    n, ko = _cname(c)
    tr = getattr(c, 'current_track_tuning', None)
    return (n, ko, _ref(tr) if tr is not None else None, _ref(c), _ccat(c))


_CAR = {}


def _careers(si):
    out = []
    try:
        for c in si.career_tracker.careers.values():
            n, ko = _cname(c)
            if n in SCHOOL:
                continue
            out.append(_cinfo(c))
    except Exception:
        pass
    return out


JOB_BADGE = {'start': 'bfe893508b16b25c', 'quit': '12d27b94a9217d62', 'fired': '9c8cd9a0bda73e26',
             'laidoff': 'd618cc00feca6db5', 'retire': '8ef3b288550d4e19', 'promote': '408082bf11618a7b',
             'top': 'd3e78002eef2e296', 'demote': '84ec56e7549d1739'}
JOB_TEXT = {'start': ('%s 일을 시작함', MID), 'quit': ('%s 일을 그만둠', MID), 'fired': ('%s 일에서 해고당함', STRONG),
            'laidoff': ('%s 일에서 정리 해고당함', STRONG), 'retire': ('%s 일에서 은퇴함', STRONG),
            'top': ('%s 일에서 정상에 오름', STRONG), 'demote': ('%s 일에서 강등됨', MID)}
_END = {'quit': 1, 'retire': 2, 'fired': 3, 'laidoff': 4}     # 같은 날 같은 직업이 끝나면 센 쪽 하나만
_SKIPCAT = ('School', 'Volunteer', 'UniversityCourse')


def _job(si, act, ci, level=None, rk=None):
    """직업 추억 한 줄 — 아이콘은 직업군, 배지는 사건(취직·해고…)"""
    if si is None or not ci:
        return
    n, ko, tr, cid, cat = (tuple(ci) + (None,) * 5)[:5]
    if n in SCHOOL or (cat or '') in _SKIPCAT or 'Volunteer' in (n or '') or 'university' in (n or '').lower():
        return
    day = _when(None).get('day')
    ic = _ICO['id'].get(str(tr)) or _ICO['id'].get(str(cid))
    ref = {'track': tr, 'career': cid, 'job': n, 'act': act}
    sid = str(si.sim_id)
    if act == 'promote':
        first = not any(m.get('kind') == 'job' and (m.get('ref') or {}).get('act') == 'promote'
                        for m in _rec(si)['mem'])
        ref['level'] = level
        text, pw = (('처음 승진함 (%s %s단계)', MID) if first else ('%s %s단계로 승진함', WEAK))
        return add_memory(si, 'job', text % (ko, level), pw, None, once='promo:%s:%s' % (n, level), ref=ref,
                          ic=ic, ic2=JOB_BADGE['promote'], rk=rk,
                          parts={'직업': ko, '단계': level, '직업변화': ('case', 'promote1' if first else 'promote')})
    text, pw = JOB_TEXT[act]
    if act == 'start' and cat in ('TeenPartTime', 'AdultPartTime', 'TeenSideHustle'):
        if not any(m.get('kind') == 'job' and (m.get('ref') or {}).get('pt') for m in _rec(si)['mem']):
            text, pw = '첫 아르바이트를 시작함 (%s)', MID
            ref['pt'] = 1
    grp = 'end' if act in _END else act
    key = 'job:%s:%s:%s' % (grp, n, day)
    if grp == 'end':
        old = [m for m in _rec(si)['mem'] if m.get('key') == key]
        if old:
            if _END.get((old[0].get('ref') or {}).get('act'), 0) >= _END[act]:
                return
            _forget(sid, lambda m: m.get('key') == key)
    m = add_memory(si, 'job', text % ko if '%s' in text else text, pw, None, once=key, ref=ref, ic=ic, ic2=JOB_BADGE[act], rk=rk,
                   parts={'직업': ko, '직업변화': ('case', 'parttime' if ref.get('pt') else act)})
    _CAR[sid] = _careers(si)
    return m


def _school(si, career, text, key):
    try:
        tr = getattr(career, 'current_track_tuning', None)
        ic = _ICO['id'].get(str(_ref(tr))) if tr is not None else None
        add_memory(si, 'school', text, MID, None, once=key, ic=ic or ICON_DEF.get('school'))
    except Exception:
        _err('school')


def on_promoted(si, career, level, track):
    try:
        n, ko = _cname(career)
        if n in SCHOOL:
            try:
                top = len(track.career_levels)
            except Exception:
                top = None
            if top and int(level) >= top:
                _school(si, career, '%s 성적 A+를 받음' % SCHOOL[n], 'aplus:' + n)
            return
        if not ('Adult' in n or 'Teen' in n or n in CAREER_KO) or 'Quest' in n:
            return
        ci = list(_cinfo(career))
        if track is not None:
            ci[2] = _ref(track)
        _job(si, 'promote', ci, level)
        _CAR[str(si.sim_id)] = _careers(si)
    except Exception:
        _err('promoted')


def _career_si(c):
    si = getattr(c, '_sim_info', None) or getattr(c, 'sim_info', None)
    return getattr(si, 'sim_info', si)


def on_career(c, act):
    """직업 객체에서 바로: 시작·그만둠·해고·강등"""
    try:
        si = _career_si(c)
        if si is None:
            return
        n, ko = _cname(c)
        if n in SCHOOL:
            if act == 'demote':
                try:
                    lv = int(c.level)
                except Exception:
                    lv = None
                if lv is not None and lv <= 0:
                    _school(si, c, '%s 성적 F를 받음' % SCHOOL[n], 'schoolF:%s:%s' % (n, _when(None).get('day')))
            return
        _job(si, act, _cinfo(c))
    except Exception:
        _err('career %s' % act)


def on_aspiration(si, asp):
    try:
        t = getattr(asp, 'aspiration_type', None)
        if t is None or 'FULL' not in str(getattr(t, 'name', t)):
            return
        tr = None
        last = False
        try:
            tr = si.aspiration_tracker.active_track
            vals = list(tr.aspirations.values())
            last = bool(vals) and vals[-1] is asp
        except Exception:
            pass
        g = _ref(asp)
        st = ASP_ST.get(str(g)) or ASP_ST.get(g)
        tg = _ref(tr) if tr is not None else None
        if st:
            tg = st[0]
            last = last or st[1] == 4
        tn = ASP_TR.get(str(tg)) or ASP_TR.get(tg) or (_short(tr) if tr is not None else _short(asp))
        aic = _ICO['id'].get(str(tg))
        add_memory(si, 'asp_stage', ('야망 %s단계를 이룸 (%s)' % (st[1], tn) if st else '야망 한 단계를 이룸 (%s)' % tn), MID, None, once='asp:%s' % g,
                   parts={'야망': tn, '단계': st[1] if st else ''},
                   ref={'asp': g, 'track': tg}, ic=aic)
        if last:
            add_memory(si, 'asp_done', '평생의 야망을 이룸 (%s)' % tn, STRONG, None, once='aspd:%s' % tg, parts={'야망': tn},
                       ref={'track': tg}, ic=aic)
    except Exception:
        _err('aspiration')


_ASP = {}     # 심 번호 → (야망 번호, 어린이 야망인지)


def _asp_now(si):
    try:
        a = si.primary_aspiration
        if a is None:
            return None
        return (_ref(a), bool(getattr(a, 'is_child_aspiration_track', False)))
    except Exception:
        return None


def _asp_name(g, a=None):
    return ASP_TR.get(str(g)) or (_short(a) if a is not None else str(g))


def on_asp_changed(si):
    """평생 야망을 정함/바꿈"""
    try:
        sid = str(si.sim_id)
        now = _asp_now(si)
        old = _ASP.get(sid)
        _ASP[sid] = now
        if now is None or (old is not None and old[0] == now[0]):
            return
        g = now[0]
        nm = _asp_name(g, si.primary_aspiration)
        ic = _ICO['id'].get(str(g))
        day = _when(None).get('day')
        if old is None or old[1] != now[1]:
            add_memory(si, 'asp_set', '평생 야망을 정함 (%s)' % nm, MID, None, once='aspset:%s' % g, ref={'track': g}, ic=ic, parts={'야망': nm})
        else:
            add_memory(si, 'asp_change', '평생 야망을 바꿈 (%s → %s)' % (_asp_name(old[0]), nm), MID, None,
                       once='aspch:%s:%s' % (g, day), ref={'track': g, 'from': old[0]}, ic=ic)
    except Exception:
        _err('aspiration')


BIG_MONEY = 50000


def on_money(sim, amount):
    try:
        si = getattr(sim, 'sim_info', sim)
        if si is None or amount is None or int(amount) < BIG_MONEY:
            return
        add_memory(si, 'money', '한 번에 큰돈을 벎 (§%s)' % format(int(amount), ','), STRONG, None, once='day',
                   parts={'금액': '§' + format(int(amount), ',')})
    except Exception:
        _err('money')


def on_crafted(si, obj, skill, masterwork):
    try:
        if not masterwork:
            return
        k = _short(skill) if skill is not None else ''
        add_memory(si, 'masterwork', '처음 걸작을 만듦' + (' (%s)' % SKILL_KO.get(k, k) if k else ''), MID, None,
                   parts={'분야': SKILL_KO.get(k, k) if k else ''},
                   once='mw:%s' % k)
    except Exception:
        _err('crafted')


DYN = {'DynastyFounded': ('dynasty', '가문을 세움', STRONG), 'DynastyBecomeHead': ('dynasty', '가문의 수장이 됨', STRONG),
       'DynastyBecomeHeir': ('dynasty', '가문의 후계자가 됨', MID), 'DynastyBecomeBlackSheep': ('dynasty', '가문의 골칫거리가 됨', MID),
       'DynastyKickedOut': ('dynasty', '가문에서 쫓겨남', STRONG)}


AGE_KIND = {128: 'age_infant', 2: 'age_toddler', 4: 'age_child', 8: 'age_teen', 16: 'age_ya', 32: 'age_adult', 64: 'age_elder'}
_CANDLE = {}        # 심 번호 → 생일 케이크 촛불을 분 게임 시각
_FORGOT = {}        # 심 번호 → '잊혀진 생일' 무드렛을 받은 게임 시각
BDAY_BADGE = {1: 'd7b3b0c4d9448a91', 0: '6599b0618fd1d184'}   # 생일을 축하함(이정표) · 잊혀진 생일(무드렛)


def on_candle(si):
    _CANDLE[str(si.sim_id)] = _tick()


def on_aged(si):
    """나이를 먹으면 30분(게임 시각) 기다렸다가 촛불을 불었는지 보고 '생일을 축하함/잊혀진 생일'"""
    t0 = _tick()
    sid = str(si.sim_id)
    try:                                       # 나이 먹은 날 = 새 연령 1일차, 추억 시각 = 지금(30분 기다리기 전)
        if _played(si):
            _set_astart(si, int(si.age), int(t0 // TPD) + 1)
        w0 = _when(si)
    except Exception:
        w0 = None
        _err('aged start')

    def done(*_):
        try:
            a = AGE_KO.get(int(si.age), str(si.age))
            k = AGE_KIND.get(int(si.age), 'age')
            ic = _ICO['map'].get(k) or _pick(*(AGE_ICONS.get(k) or (ICON_DEF.get(k),)))     # sscc에서 고른 것 먼저
            if int(si.age) == 128:                   # 아기 → 영아: 케이크가 없어서 생일 문구 없이
                add_memory(si, k, '%s%s 됨' % (a, _josa(a, '이', '가')), MID, None, once='age:%s' % a, ic=ic, parts={'나이': a},
                           at=(w0, t0) if w0 else None)
                return
            c, fg = _CANDLE.get(sid), _FORGOT.get(sid)
            party = c is not None and t0 - 120 * TPM <= c <= t0 + 30 * TPM     # 촛불 분 때: 2시간 전 ~ 30분 뒤
            if fg is not None and t0 - 10 * TPM <= fg <= t0 + 30 * TPM:        # 게임이 '잊혀진 생일'을 줬으면
                party = False
            b = 1 if party else 0
            add_memory(si, k, '%s%s 됨 · %s' % (a, _josa(a, '이', '가'), '생일을 축하함' if party else '잊혀진 생일'),
                       MID, None, once='age:%s' % a, ref={'bday': b}, ic=ic, ic2=_pick(BDAY_BADGE[b]),
                       parts={'나이': a, '생일': ('case', 'party' if party else 'forgot')},
                       at=(w0, t0) if w0 else None)
        except Exception:
            _err('aged')
    try:
        import alarms
        from date_and_time import create_time_span
        _ALARMS.append(alarms.add_alarm(services.current_zone(), create_time_span(minutes=30), done))
    except Exception:
        done()


_ALARMS = []

DEATH_KO = (('OLD_AGE', '노환'), ('ELDER', '노환'), ('FIRE', '화재'), ('DROWN', '익사'), ('ELECTRO', '감전'), ('STARV', '굶주림'),
            ('HUNGER', '굶주림'), ('LAUGH', '웃음'), ('EMBARRASS', '창피함'), ('ANGER', '분노'), ('ANGRY', '분노'), ('COWPLANT', '카우플랜트'),
            ('POISON', '독'), ('PUFFER', '복어 독'), ('MURPHY', '머피 침대'), ('EXHAUST', '탈진'), ('OVERHEAT', '더위'), ('HEAT', '더위'),
            ('FREEZE', '추위'), ('COLD', '추위'), ('LIGHTNING', '번개'), ('METEOR', '운석'), ('FLIES', '파리 떼'), ('SUN', '햇빛'),
            ('MOTHER', '마더 플랜트'), ('RODENT', '쥐 병'), ('STEAM', '사우나 열기'), ('WITCH', '마법 과부하'), ('OVERLOAD', '마법 과부하'),
            ('KILLER', '킬러 닭'), ('CHICKEN', '킬러 닭'), ('BEE', '벌 떼'), ('SHAME', '창피함'), ('VENDING', '자판기'), ('GRIEF', '슬픔'),
            ('FALL', '추락'), ('CLIMB', '추락'), ('FROZEN', '추위'), ('URBAN', '도시 전설'), ('POTION', '물약'), ('FAIRY', '요정 힘 고갈'),
            ('MOLD', '곰팡이'), ('LOT', '사고'))


GHOST = {"trait_ghost_anger": ["분노", "749facb71646f4ca"], "trait_ghost_animalobjects_killerchicken": ["살인 닭", "264ed166d0e9aa8e"], "trait_ghost_animalobjects_killerrabbit": ["살인 토끼", "b517e8a7ae3a994a"], "trait_ghost_beetle": ["벌레", "8cdaae93d6de2167"], "trait_ghost_brokenheart": ["실연", "d80e9943de9c0980"], "trait_ghost_climbingroute": ["추락", "95b5b8fc5ceb7903"], "trait_ghost_cowplant": ["카우플랜트", "54cf1a3821ae9d45"], "trait_ghost_curses_nightstalker_stalker": ["밤의 분노", "749facb71646f4ca"], "trait_ghost_deathflower": ["죽음의 꽃", "31d179da7d021f72"], "trait_ghost_drown": ["익사", "c1b19cd8530db3d0"], "trait_ghost_elderexhaustion": ["과로", "4ccd249c82abab81"], "trait_ghost_electrocution": ["감전", "b93fa3a1ea75d8be"], "trait_ghost_embarrassment": ["창피함", "03b6f4ad8142deed"], "trait_ghost_emotionalstarvation": ["감정 굶주림", "6a13f9e00f41c38f"], "trait_ghost_fire": ["화재", "49f163e184078a83"], "trait_ghost_flies": ["파리 떼", "f7ea30e6f8391282"], "trait_ghost_frozen": ["동상", "d5db43ab49b69057"], "trait_ghost_hunger": ["굶주림", "d284c3d26c1689a0"], "trait_ghost_laugher": ["웃음", "6648d3749d297573"], "trait_ghost_lightning": ["번개", "e6add89784ac1117"], "trait_ghost_meteorite": ["운석", "da00d410bad368db"], "trait_ghost_moldsystem": ["곰팡이", "c44c6bd050abb0b5"], "trait_ghost_motherplant": ["마더 플랜트", "3a4128d008b2bcef"], "trait_ghost_murphybed": ["머피 침대", "238fd1bef06d282d"], "trait_ghost_oldage": ["노환", "4474ede816feb2eb"], "trait_ghost_overheat": ["더위", "40e28a287edeb0c0"], "trait_ghost_petcrow": ["까마귀", "de35501b11b480c1"], "trait_ghost_poison": ["독", "9e7df71812b9f93b"], "trait_ghost_rodent_disease": ["설치류열", "e470c080c4c9497d"], "trait_ghost_seancetable": ["영적 파워", "6648d3749d297573"], "trait_ghost_secretpassageway": ["뻐꾸기 시계", "1ce6189dca39998e"], "trait_ghost_steam": ["사우나 열기", "dece1d2b4f91ac5f"], "trait_ghost_stinkbomb": ["악취탄", "1833f978fd1d471f"], "trait_ghost_urbanmyth_ep12death": ["도시 전설", "4783919a1e761efd"], "trait_ghost_vendingmachine": ["자판기", "7b1b9d94e2380286"], "trait_ghost_witchoverload": ["마법 과부하", "bb54619ef5687cac"]}   # 유령 특성 이름(소문자) → [원인, 아이콘]


def _ghost(si):
    """죽은 원인의 유령 특성 → (원인, 아이콘 번호) — 게임의 DEATH_TYPE_GHOST_TRAIT_MAP을 그대로 씀"""
    try:
        from interactions.utils.death import DeathTracker
        dt = getattr(si, 'death_type', None)
        if dt is None:
            dt = getattr(getattr(si, 'death_tracker', None), 'death_type', None)
        t = DeathTracker.DEATH_TYPE_GHOST_TRAIT_MAP.get(dt)
        if t is None:
            return None, None
        nm = (getattr(t, '__name__', '') or '').lower()
        g = GHOST.get(nm)
        ic = None
        try:
            ic = '%016x' % int(t.icon.instance)
        except Exception:
            pass
        return (g[0] if g else None), (ic or (g[1] if g else None))
    except Exception:
        return None, None


def _death_cause(si):
    try:
        dt = getattr(si, 'death_type', None)
        nm = str(getattr(dt, 'name', dt) or '').upper()
        for k, ko in DEATH_KO:
            if k in nm:
                return ko
        return nm.replace('_', ' ').lower() or '알 수 없는 이유'
    except Exception:
        return '알 수 없는 이유'


def _ro(word):
    """'노환' → '노환으로', '독' → '독으로', '추위' → '추위로'"""
    try:
        c = ord(word[-1])
        if 0xAC00 <= c <= 0xD7A3:
            j = (c - 0xAC00) % 28
            return word + ('로' if j in (0, 8) else '으로')
    except Exception:
        pass
    return word + '(으)로'


def _alien(si):
    try:
        return any('alien' in t.__name__.lower() for t in si.trait_tracker.equipped_traits)
    except Exception:
        return False


_SCI = {}          # 심 번호 → 과학의 힘으로 아기를 가진 게임 시각


def _science_fix(p):
    """과학의 힘으로 가진 아기인가 — 임신 시작 6시간 안에 태어났거나 과학 출처. 맞으면 남아 있던 '임신함'은 지움"""
    try:
        if p is None:
            return False
        sid = str(p.sim_id)
        now = _tick()
        sci = sid in _SCI and now - _SCI[sid] <= 6 * 60 * TPM
        r = _DATA.get('sims', {}).get(sid)
        for m in list(r['mem'] if r else []):
            if m.get('kind') in ('pregnant', 'pregnant_science') and now - (m.get('tick') or 0) <= 6 * 60 * TPM:
                sci = True
                _forget(sid, lambda x: x is m)
        _SCI.pop(sid, None)
        return sci
    except Exception:
        _err('science_fix')
        return False


def on_pregnant(si, partner, science=False):
    if science or partner is None or str(partner.sim_id) == str(si.sim_id):
        _SCI[str(si.sim_id)] = _tick()          # 따로 남기지 않음 — 태어날 때 '과학의 힘으로 아이를 얻음'으로
    elif _alien(partner) and not _alien(si):
        add_memory(si, 'pregnant_alien', '외계인 아이를 임신함', STRONG, None, once='day')
    else:
        add_memory(si, 'pregnant', '{o}의 아이를 임신함', STRONG, partner, once='day')


def on_death(dead):
    if dead is None:
        return
    gc, gic = _ghost(dead)
    cause = _ro(gc or _death_cause(dead))
    gic = gic or ICON_DEF.get('died')
    add_memory(dead, 'died', '%s 죽음' % cause, STRONG, None, once='died', notify=False, ref={'cause': cause}, ic=gic,
               parts={'원인': cause})
    seen = set()
    groups = [_parents(dead), _children(dead), _siblings(dead)]
    for p in _parents(dead):
        groups.append(_parents(_si(p)))
        groups.append(_siblings(_si(p)))
    for c in _children(dead):
        groups.append(_children(_si(c)))
    for s in _siblings(dead):
        groups.append(_children(_si(s)))
    for g in groups:
        for x in g:
            if x in seen or x == int(dead.sim_id):
                continue
            seen.add(x)
            me = _si(x)
            if not _played(me):
                continue
            rel = _relation(me, dead)
            if rel:
                add_memory(me, 'family_died', '%s {o}가 %s 죽음' % (rel, cause), STRONG, dead, once='fd:%s' % dead.sim_id,
                           parts={'관계': rel, '원인': cause},
                           ic=gic)


# ---------- 가족 구성 바뀜(동거인·분가·합가·이사) ----------
def _played_now():
    cur = {}
    try:
        for hh in services.household_manager().values():
            try:
                if not hh.is_played_household:
                    continue
            except Exception:
                continue
            for si in hh.sim_info_gen():
                cur[str(si.sim_id)] = [str(hh.id), str(hh.home_zone_id), getattr(hh, 'name', '') or '']
    except Exception:
        _err('played_now')
    return cur


def _fresh_member(si):
    r = _rec(si)
    if not r['mem'] and int(si.age) in (1, 128):
        return True
    today = _when(None).get('day', 0)
    return any(m.get('kind') in ('born', 'born_home', 'born_hospital') and today - m.get('when', {}).get('day', -99) <= 1 for m in r['mem'])


def refresh_households():
    d = _load()
    old = d.get('snap') or {}
    cur = _played_now()
    for sid in cur:
        x = _si(sid)
        if x is not None:
            _CAR[sid] = _careers(x)
            if sid not in _ASP:
                _ASP[sid] = _asp_now(x)
    if not old or not _TRUST['snap']:                 # 처음이거나 파일이 이 세이브 시점과 짝이 아님 → 비교 없이 기준만 잡음
        d['snap'] = cur
        _SNAP['tick'] = _tick()
        _TRUST['snap'] = True
        _prehistory_all(cur)
        return
    try:
        by_hh_old, by_hh_new = {}, {}
        for k, v in old.items():
            by_hh_old.setdefault(v[0], set()).add(k)
        for k, v in cur.items():
            by_hh_new.setdefault(v[0], set()).add(k)
        for sid, v in cur.items():
            si = _si(sid)
            if si is None:
                continue
            o = old.get(sid)
            if o is None:
                if _fresh_member(si):
                    continue                                  # 막 태어났거나 입양된 심 — 따로 기록됨
                mates = (by_hh_new.get(v[0], set()) - {sid}) & set(old.keys())
                if any(m.get('kind') == 'join' and (m.get('ref') or {}).get('hh') == v[0] for m in _rec(si)['mem']):
                    continue                                  # 이미 이 가구에 들어온 추억이 있음
                add_memory(si, 'join', '새 가족과 살게 됨' + (' (%s)' % v[2] if v[2] else ''), MID, None, once='day', ref={'hh': v[0]},
                           parts={'가구': v[2]})
                for m in mates:
                    add_memory(_si(m), 'mate_in', '{o}와 함께 살게 됨', MID, si, once='day')
            elif o[0] != v[0]:
                was = by_hh_old.get(v[0], set())
                if was - {sid}:
                    add_memory(si, 'merge', '합가함' + (' (%s)' % v[2] if v[2] else ''), MID, None, once='day', parts={'가구': v[2]})
                else:
                    add_memory(si, 'split', '분가함', MID, None, once='day')
                for m in (by_hh_old.get(o[0], set()) - {sid}):
                    if m in cur and cur[m][0] == o[0]:
                        add_memory(_si(m), 'mate_out', '함께 살던 {o}가 떠남', MID, si, once='day')
                for m in ([] if _fresh_member(si) else (was - {sid})):
                    if m in cur and cur[m][0] == v[0]:
                        add_memory(_si(m), 'mate_in', '{o}와 함께 살게 됨', MID, si, once='day')
            elif o[1] != v[1] and v[1] not in ('0', ''):
                add_memory(si, 'move', '이사함', MID, None, once='move:%s' % v[1])
        for sid, o in old.items():
            if sid in cur:
                continue
            si = _si(sid)
            if si is None or getattr(si, 'is_dead', False):
                continue
            for m in (by_hh_old.get(o[0], set()) - {sid}):
                if m in cur and cur[m][0] == o[0]:
                    add_memory(_si(m), 'mate_out', '함께 살던 {o}가 떠남', MID, si, once='day')
    except Exception:
        _err('refresh_households')
    if cur != old:
        d['snap'] = cur
        _SNAP['tick'] = _tick()
    _prehistory_all(cur)


# ---------- 생성 전 추억 (추정) ----------
def _stage_days(si, age):
    """그 연령대 길이(일) — 게임의 수명 설정대로, 못 읽으면 '보통' 기본값"""
    try:
        from sims.sim_info_types import Age
        tr = si.get_aging_data().get_age_transition_data(Age(age))
        v = float(tr.get_age_duration(si))
        if v > 0:
            return v
    except Exception:
        pass
    return AGE_DAYS_DEF.get(int(age), 7)


def _stages(si):
    try:
        have = set(int(a) for a in si.get_aging_data().ages)
        st = [a for a in AGE_ORDER if a in have]
        if st:
            return st
    except Exception:
        pass
    return list(AGE_ORDER)


def _prehistory(si):
    """처음 알아본 심: 지금 연령이 된 날에서 수명 설정대로 거꾸로 세어 태어남·연령 추억(추정)을 만듦. 심마다 한 번"""
    if si is None or not _played(si):
        return
    sid = str(si.sim_id)
    r = _rec(si)
    if r.get('pre') or (_META.get(sid) or {}).get('pre'):
        return
    if not any(m.get('kind') in ('born', 'born_home', 'born_hospital') for m in r['mem']) and not r['mem'] \
            and int(si.age) in (1, 128):
        return                                            # 방금 생긴 아기 — 출생·입양 기록을 기다렸다가 다음에 다시 봄
    _META.setdefault(sid, {'name': _name(si)})['pre'] = 1
    r['pre'] = 1
    if any(m.get('kind') in ('born_home', 'born_hospital') for m in r['mem']):
        return                                            # 이번 판에 태어남 — 그 뒤는 실제 기록이 있음 (입양된 아이는 만들어 줌)
    st = _stages(si)
    cur = int(si.age)
    if cur not in st:
        return
    starts = {cur: _age_start(si)}
    s = starts[cur]
    past = st[:st.index(cur)]
    for a in reversed(past):
        s -= max(1, int(round(_stage_days(si, a))))
        starts[a] = s
    has_born = any(m.get('kind') in ('born', 'born_home', 'born_hospital') for m in r['mem'])
    adopted = any(m.get('kind') == 'adopted' for m in r['mem'])
    for a in past + [cur]:
        day = starts[a]
        w = {'day': day, 'est': 1, 'age': AGE_KO.get(a, str(a)), 'aday': 1}
        w.update(_cal_of(day))
        at = (w, (day - 1) * TPD)
        nm = AGE_KO.get(a, str(a))
        if a == st[0]:
            if not has_born:
                pn = '' if adopted else _pnames(si)              # 입양된 아이의 가계도 부모는 입양 부모
                add_memory(si, 'born', '태어남 (추정)' + (' (부모: %s)' % pn if pn else ''), STRONG, None, once='born', notify=False, at=at,
                           parts={'부모': pn})
        else:
            add_memory(si, AGE_KIND.get(a, 'age'), '%s%s 됨 (추정)' % (nm, _josa(nm, '이', '가')), MID, None, parts={'나이': nm},
                       once='age:%s' % nm, notify=False, at=at)


def _prehistory_all(cur):
    for sid in cur:
        try:
            _prehistory(_si(sid))
        except Exception:
            _err('prehistory %s' % sid)


_PENDING = [None]


def _later_refresh():
    try:
        import alarms, date_and_time
        if _PENDING[0] is not None:
            return
        zone = services.current_zone()

        def cb(_h):
            _PENDING[0] = None
            refresh_households()
        _PENDING[0] = alarms.add_alarm(zone, date_and_time.create_time_span(minutes=1), cb)
    except Exception:
        _PENDING[0] = None
        refresh_households()


# ---------- 게임 사건 받기 ----------
class _Handler:
    def handle_event(self, sim_info, event, resolver):
        if not _LIVE[0]:
            return
        try:
            kw = getattr(resolver, 'event_kwargs', None) or {}
            if event == TestEvent.AgedUp:
                if sim_info is not None and int(sim_info.age) != 1:
                    on_aged(sim_info)
            elif event == TestEvent.AddRelationshipBit:
                bit = kw.get('relationship_bit')
                if sim_info is not None and bit is not None:
                    on_bit(sim_info, getattr(bit, '__name__', str(bit)), _si(kw.get('target_sim_id')))
            elif event == TestEvent.OffspringCreated:
                on_born(sim_info, list(kw.get('offspring_infos') or []))
            elif event == TestEvent.ChildAdopted:
                on_adopted(sim_info, kw.get('adopted_sim_info'))
                _later_refresh()
            elif event == TestEvent.InteractionComplete:
                inter = kw.get('interaction')
                if inter is not None and sim_info is not None:
                    on_interaction(sim_info, inter)
            elif event == TestEvent.SkillLevelChange:
                on_skill(sim_info, kw.get('skill'), kw.get('new_level'))
            elif event == TestEvent.CareerPromoted:
                on_promoted(sim_info, kw.get('career'), kw.get('level'), kw.get('track'))
            elif event == TestEvent.MilestoneCompleted:
                on_aspiration(sim_info, kw.get('unlocked'))
            elif event == TestEvent.SimoleonsEarned:
                on_money(kw.get('sim') or sim_info, kw.get('amount'))
            elif event == TestEvent.ItemCrafted:
                on_crafted(sim_info, kw.get('crafted_object'), kw.get('skill'), kw.get('masterwork'))
            elif _DYNEV.get(event):
                k, t, pw = DYN[_DYNEV[event]]
                add_memory(sim_info, k, t, pw, None, once='%s:%s' % (_DYNEV[event], _when(None).get('day')))
            elif event == _ASPEV:
                if sim_info is not None:
                    on_asp_changed(sim_info)
            elif _BUFFEV is not None and event == _BUFFEV:
                bt = kw.get('buff') or kw.get('buff_type')
                if sim_info is not None and getattr(bt, '__name__', '') == 'Buff_Forgotten_Birthday':
                    _FORGOT[str(sim_info.sim_id)] = _tick()
                if _RULES.get('buff') and sim_info is not None:
                    on_buff(sim_info, kw.get('buff') or kw.get('buff_type'))
            elif event == TestEvent.SimDeathTypeSet:
                on_death(sim_info)
            elif event in (TestEvent.HouseholdChanged, TestEvent.SimHomeZoneChanged):
                _later_refresh()
        except Exception:
            _err('handle_event %s' % event)


_HANDLER = _Handler()
_ASPEV = getattr(TestEvent, 'AspirationChanged', None)
_BUFFEV = getattr(TestEvent, 'BuffBeganEvent', None)
_DYNEV = {}
for _n in DYN:
    _e = getattr(TestEvent, _n, None)
    if _e is not None:
        _DYNEV[_e] = _n
EVENTS = tuple(e for e in (
    TestEvent.AgedUp, TestEvent.AddRelationshipBit, TestEvent.OffspringCreated, TestEvent.SimDeathTypeSet,
    TestEvent.HouseholdChanged, TestEvent.SimHomeZoneChanged, getattr(TestEvent, 'ChildAdopted', None),
    TestEvent.InteractionComplete, TestEvent.SkillLevelChange, getattr(TestEvent, 'CareerPromoted', None),
    TestEvent.MilestoneCompleted, TestEvent.SimoleonsEarned, TestEvent.ItemCrafted, _ASPEV, _BUFFEV) + tuple(_DYNEV) if e is not None)


def _register():
    em = services.get_event_manager()
    try:
        em.unregister(_HANDLER, EVENTS)
    except Exception:
        pass
    em.register(_HANDLER, EVENTS)


# ---------- 게임 코드에 끼워 넣기 ----------
def _wrap(cls, name, after):
    orig = getattr(cls, name)

    def f(self, *a, **k):
        r = orig(self, *a, **k)
        if _LIVE[0]:
            try:
                after(self, r, *a, **k)
            except Exception:
                _err('wrap %s' % name)
        return r
    f.__name__ = name
    setattr(cls, name, f)


try:                                                      # 게임에서 다른 심을 고르면 추억 창도 따라감
    from server.client import Client
    for _nm in ('set_active_sim_info', 'set_active_sim_by_id', 'set_active_sim'):
        if hasattr(Client, _nm):
            _wrap(Client, _nm, lambda self, r, *a, **k: _live() if _LIVE[0] else None)
except Exception:
    _err('inject client')

try:
    from zone import Zone
    _orig_loaded = Zone.on_loading_screen_animation_finished

    def _on_loaded(self, *a, **k):
        r = _orig_loaded(self, *a, **k)
        try:
            reload_data(True)
            _icons_load()
            _register()
            _mark_current(_DATA.get('slot'))
            _LIVE[0] = True
            refresh_households()
            _live()
            _inject_pie()
            d = _load()
            n = sum(len(v['mem']) for v in d['sims'].values())
            _notify('추억 모드 %s' % VERSION, '켜졌어요 · 이 세이브 추억 %d개 (치트 창에 memories) — 추억은 게임을 저장할 때 같이 저장돼요' % n)
        except Exception:
            _err('on_loaded')
        return r
    Zone.on_loading_screen_animation_finished = _on_loaded

    _orig_teardown = getattr(Zone, 'on_teardown', None)
    if _orig_teardown is not None:
        def _on_teardown(self, *a, **k):
            _LIVE[0] = False
            return _orig_teardown(self, *a, **k)
        Zone.on_teardown = _on_teardown
except Exception:
    _err('inject zone')

try:                                                      # 게임 저장 → 추억 파일 저장
    from services.persistence_service import PersistenceService
    _orig_sg = PersistenceService._save_game_gen

    def _save_game_gen(self, timeline, save_game_data, *a, **k):
        r = yield from _orig_sg(self, timeline, save_game_data, *a, **k)
        try:
            _on_saved(r, save_game_data)
        except Exception:
            _err('commit')
        return r
    PersistenceService._save_game_gen = _save_game_gen
except Exception:
    _err('inject save')

try:                                                      # 임신
    from sims.pregnancy.pregnancy_tracker import PregnancyTracker

    def _after_preg(self, r, parent_a=None, parent_b=None, *a, **k):
        v = self.is_pregnant
        if callable(v):
            v = v()
        if v:
            me = getattr(self, '_sim_info', None)
            pa = parent_a.sim_info if hasattr(parent_a, 'sim_info') else parent_a
            pb = parent_b.sim_info if hasattr(parent_b, 'sim_info') else parent_b
            other = pb if pb is not None and pb is not me else pa
            org = ' '.join(str(x) for x in list(a) + list(k.values())).upper()
            _log_new('임신 인자', org[:200] or '없음')
            sci = 'SCIENCE' in org or 'SCIENTIFIC' in org
            if me is not None:
                on_pregnant(me, None if sci or other is me else other, sci)
    _wrap(PregnancyTracker, 'start_pregnancy', _after_preg)
except Exception:
    _err('inject pregnancy')

try:                                                      # 성장 발달·인생 이정표
    from developmental_milestones.developmental_milestone_tracker import DevelopmentalMilestoneTracker

    def _after_ms(self, r, milestone=None, *a, **k):
        si = getattr(self, '_sim_info', None)
        nm = getattr(milestone, '__name__', '')
        if si is None or not nm or 'RetroactiveOnly' in nm:
            return
        rk = 'ms:' + nm
        o = _ms_other(si, nm, a, k, r, self, milestone)
        if nm == 'infantMilestones_Generic_BirthAtHospital':
            _born_hospital(si)
            if _wants(rk):
                add_memory(si, 'born_hospital', _gname(rk) or '병원에서 출생함', STRONG, None, once=rk, ref={'ms': nm}, rk=rk, notify=False)
        elif nm in GROW:
            add_memory(si, 'grow', GROW[nm], WEAK, o, once=rk, ref={'ms': nm}, rk=rk)
        elif nm in LIFE:
            kind, text, power = LIFE[nm]
            if o is not None and nm in MS_O:
                text = MS_O[nm]
            ref = {'ms': nm}
            act = MS_JOB.get(nm)
            if act:                                   # 직업 이정표 → 직업 추억(직업군 아이콘 + 사건 배지)으로
                sid = str(si.sim_id)
                cs = _careers(si)
                if act in _END:
                    gone = [c for c in _CAR.get(sid, []) if c[0] not in [x[0] for x in cs]]
                    cs = gone or _CAR.get(sid, [])
                elif act == 'start':
                    new = [c for c in cs if c[0] not in [x[0] for x in _CAR.get(sid, [])]]
                    cs = new or cs
                if act == 'promote' or not cs:        # 승진은 승진 사건이 따로 남김
                    _CAR[sid] = _careers(si)
                    if _wants(rk):
                        add_memory(si, kind, text, power, None, once=rk, ref=ref, rk=rk)
                    return
                for c in cs:
                    _job(si, act, c, rk=rk)
                _CAR[sid] = _careers(si)
                return
            rep = nm in ('lifeMilestone_GotJob', 'lifeMilestone_QuitJob', 'lifeMilestone_GotFired', 'lifeMilestone_GotLaidOff',
                         'lifeMilestone_StruckByLightning', 'lifeMilestone_AbductedByAliens', 'lifeMilestone_SavedFromDeath',
                         'lifeMilestone_Resurrected', 'lifeMilestone_GotEvicted', 'lifeMilestone_WonLottery',
                         'lifeMilestone_ReachedTopOfCareer', 'lifeMilestone_Retired') or nm.startswith('lifeMilestone_Became')
            m = add_memory(si, kind, text, power, o, once=('ms:%s:%s' % (nm, _when(None).get('day'))) if rep else rk, ref=ref,
                           rk=rk)
            if nm == 'lifeMilestone_SelfDiscovery':
                _self_discovery(si, m)
        elif nm in _LIFE_OTHER or nm in ('infantMilestones_Generic_Birth', 'infantMilestones_Generic_BirthAtHome'):
            if _wants(rk):                            # 다른 길(관계 표시·출생)로도 받는 것 — 추억 목록에 넣었을 때만 이정표로도
                add_memory(si, 'life', MS_O[nm] if o is not None and nm in MS_O else (_gname(rk) or nm), MID, o, once=rk, ref={'ms': nm}, rk=rk)
        else:                                         # 모드에 없던 이정표 — 게임 한국어 이름으로
            grow = nm.startswith('infantMilestones_') or nm.startswith('lifeMilestone_Toddler_')
            _log_new('성장 이정표' if grow else '인생 이정표', nm)
            add_memory(si, 'grow' if grow else 'life', MS_O[nm] if o is not None and nm in MS_O else (_gname(rk) or nm), WEAK if grow else MID, o,
                       once=rk, ref={'ms': nm}, rk=rk)
    MS_O = {'lifeMilestone_BestFriend': '{o}와 단짝이 됨', 'lifeMilestone_CaughtCheatingBySim': '바람피우다 {o}에게 들킴',
            'lifeMilestone_CaughtSimCheating': '{o}가 바람피운 걸 알게 됨', 'lifeMilestone_EndedRomanticRel': '{o}와 헤어짐',
            'lifeMilestone_Engaged': '{o}와 약혼함', 'lifeMilestone_EngagementRejected': '{o}에게 청혼했다가 거절당함',
            'lifeMilestone_FellInLove': '{o}와 사랑에 빠짐', 'lifeMilestone_FirstWoohoo': '{o}와 첫 관계',
            'lifeMilestone_HadAffair': '{o}와 바람을 피움', 'lifeMilestone_HadSim': '아이 {o}가 태어남',
            'lifeMilestone_Married': '{o}와 결혼함', 'lifeMilestone_SignificantOther': '{o}와 연인이 됨',
            'lifeMilestone_Widowed': '배우자 {o}를 잃음', 'lifeMilestone_AdoptedSim': '아이 {o}를 입양함',
            'lifeMilestone_Enemy': '{o}와 처음 원수가 됨', 'lifeMilestone_FirstFight': '{o}와 처음 크게 싸움',
            'lifeMilestone_Toddler_FirstFriend': '{o}와 첫 친구가 됨', 'lifeMilestone_ResurrectedBySim': '{o} 덕분에 되살아남',
            'lifeMilestone_ResurrectedSim': '{o}를 되살림', 'lifeMilestone_Life_CryptFriend': '지하 묘지에서 {o}와 친구가 됨',
            'lifeMilestone_AdoptedPet': '반려동물 {o}를 들임', 'lifeMilestone_AdoptedTiger': '호랑이 {o}를 들임',
            'lifeMilestone_Life_AdoptedHorse': '말 {o}를 들임', 'lifeMilestone_Life_FoalBirth': '망아지 {o}가 태어남',
            'lifeMilestone_Life_HadSimGrim': '저승사자의 아이 {o}를 얻음'}
    MS_JOB = {'lifeMilestone_GotJob': 'start', 'lifeMilestone_QuitJob': 'quit', 'lifeMilestone_GotFired': 'fired',
              'lifeMilestone_GotLaidOff': 'laidoff', 'lifeMilestone_Retired': 'retire',
              'lifeMilestone_ReachedTopOfCareer': 'top', 'lifeMilestone_FirstPromotion': 'promote'}
    _LIFE_OTHER = {'lifeMilestone_Adopted', 'lifeMilestone_AdoptedSim', 'lifeMilestone_BestFriend', 'lifeMilestone_Birthday',
                   'lifeMilestone_CaughtCheatingBySim', 'lifeMilestone_CaughtSimCheating', 'lifeMilestone_Died',
                   'lifeMilestone_EndedRomanticRel', 'lifeMilestone_Engaged', 'lifeMilestone_EngagementRejected',
                   'lifeMilestone_FellInLove', 'lifeMilestone_FirstWoohoo', 'lifeMilestone_HadAffair', 'lifeMilestone_HadSim',
                   'lifeMilestone_Married', 'lifeMilestone_SignificantOther', 'lifeMilestone_Widowed', 'lifeMilestone_FirstMessAround'}
    _wrap(DevelopmentalMilestoneTracker, 'unlock_milestone', _after_ms)
except Exception:
    _err('inject milestones')


# ---------- 0.7: 직업·대학·특성 ----------
TRAIT_MEM = {
    'trait_HSExit_Graduate_Honors': ('school', '고등학교를 우등생으로 졸업함', STRONG, 'e9215f19daa7f3b5'),
    'trait_HSExit_Graduate_Valedictorian': ('school', '졸업생 대표로 뽑힘', STRONG, '72fd7a05e9dc0f54'),
    'trait_HSExit_Graduate_Early': ('school', '고등학교를 일찍 졸업함', MID, '67db92a73b6e84c7'),
    'trait_reward_Child_Confidence_HighSelfEsteem': ('grow_trait', '자존감 높은 아이로 자람', MID, '37bfe473767a1254'),
    'trait_reward_Child_Confidence_LowSelfEsteem': ('grow_trait', '자존감 낮은 아이로 자람', MID, '715470ddf3fa4c78'),
    'trait_Top_Notch_Toddler': ('grow_trait', '엘리트 유아로 자람', MID, '218edd2f2235e60a'),
    'trait_Happy_Toddler': ('grow_trait', '행복한 유아로 자람', MID, '7fdf41d5e03bf989'),
    'trait_Reward_Infant_Happy': ('grow_trait', '행복한 영아로 자람', MID, 'd44d3c3481e51d0c'),
    'trait_Reward_Infant_Unhappy': ('grow_trait', '불행한 영아로 자람', MID, 'ba5b8fe557889a67'),
}
UNIV_KO = {'britechester': '브라이트체스터 대학', 'foxbury': '폭스베리 대학'}


def _sim_of(c, si):
    """여러 모양(심 정보·심·심 번호)에서 다른 심 하나"""
    try:
        if c is None or c is si:
            return None
        if hasattr(c, 'sim_id') and hasattr(c, 'first_name'):
            return c if str(c.sim_id) != str(si.sim_id) else None
        x = getattr(c, 'sim_info', None)
        if x is not None and hasattr(x, 'sim_id'):
            return x if str(x.sim_id) != str(si.sim_id) else None
        if isinstance(c, int) and c > 1000:
            x = _si(c)
            return x if x is not None and str(x.sim_id) != str(si.sim_id) else None
    except Exception:
        pass
    return None


MS_NEW_PET = ('lifeMilestone_AdoptedPet', 'lifeMilestone_Life_AdoptedHorse', 'lifeMilestone_AdoptedTiger', 'lifeMilestone_Life_FoalBirth')
MS_NEW_KID = ('lifeMilestone_AdoptedSim', 'lifeMilestone_HadSim', 'lifeMilestone_Life_HadSimGrim')


def _ms_other(si, nm, a, k, r=None, tr=None, ms=None):
    """이정표의 상대: 게임이 넘겨준 심 → 없으면 새로 들어온 반려동물·아이"""
    try:
        cs = list(a) + list(k.values()) + ([r] if r is not None else [])
        try:                                                    # 트래커가 들고 있는 이 이정표의 기록
            for an in ('get_milestone_data', '_get_milestone_data', 'get_data'):
                f = getattr(tr, an, None)
                if f is not None and ms is not None:
                    try:
                        cs.append(f(ms))
                    except Exception:
                        pass
        except Exception:
            pass
        for c in cs:
            x = _sim_of(c, si)
            if x is not None:
                return x
            for at in ('target_sim_info', 'target_sim', 'other_sim_info', 'other_sim', 'target_sim_id', '_target_sim_id', 'other_sim_id'):
                x = _sim_of(getattr(c, at, None), si)
                if x is not None:
                    return x
        _log_new('이정표 인자', '%s  %s' % (nm, ', '.join(type(c).__name__ for c in list(a) + list(k.values())) or '없음'))
        if nm in MS_NEW_PET or nm in MS_NEW_KID:
            pet = nm in MS_NEW_PET
            old = _DATA.get('snap') or {}
            xs = [x for x in si.household.sim_info_gen()
                  if str(x.sim_id) != str(si.sim_id) and (_species_ko(x) != '사람') == pet]
            new = [x for x in xs if str(x.sim_id) not in old]          # 아직 가족 기록에 없는 = 방금 들어옴
            if new:
                return new[0]
            def young(x):
                try:
                    return (AGE_ORDER.index(int(x.age)), float(x.age_progress))
                except Exception:
                    return (99, 99.0)
            return min(xs, key=young) if xs else None                # 없으면 가장 어린 반려동물·아이
    except Exception:
        _err('ms_other %s' % nm)
    return None


_TLAST = {}       # 심 번호 → (게임 시각, 특성 이름) 마지막으로 생긴 특성
_SDPEND = {}      # 심 번호 → 특성을 기다리는 '자아 발견' 추억


def _sd_text(m, nm):
    """자아 발견 추억에 얻은 특성 이름과 배지"""
    ko = _gname('trait:' + nm) or nm
    if ' · ' not in m.get('text', ''):
        m['text'] = m.get('text', '자아 발견') + ' · ' + ko
    ic = _gicon('trait:' + nm)
    if ic:
        m['ic2'] = ic
    m.setdefault('ref', {})['trait'] = nm


def _trait_seen(si, nm):
    try:
        sid = str(si.sim_id)
        now = _tick()
        _TLAST[sid] = (now, nm)
        m = _SDPEND.pop(sid, None)
        if m is not None and now - (m.get('tick') or 0) <= 30 * TPM:
            if any(x[2] is m for x in _PEND):
                _sd_text(m, nm)                         # 아직 저장 전 — 그대로 고침
            else:
                r = _DATA.get('sims', {}).get(sid)
                if r is not None:
                    m2 = dict(m, id=uuid.uuid4().hex[:12])
                    _sd_text(m2, nm)
                    _forget(sid, lambda x: x is m)
                    r['mem'].append(m2)
                    _PEND.append((sid, r['name'], m2))
            _live()
    except Exception:
        _err('trait_seen')


def _self_discovery(si, m):
    """이정표가 오기 30분 전 안에 생긴 특성이 있으면 붙이고, 없으면 특성이 생길 때 붙임"""
    if not m:
        return
    sid = str(si.sim_id)
    t = _TLAST.get(sid)
    if t and _tick() - t[0] <= 30 * TPM:
        _sd_text(m, t[1])
        _live()
    else:
        _SDPEND[sid] = m


def on_buff(si, buff):
    """추억설정에서 더한 무드렛을 받았을 때"""
    try:
        nm = getattr(buff, '__name__', '') or ''
        if not nm or not _wants('buff:' + nm):
            return
        add_memory(si, 'buff', _gname('buff:' + nm) or nm, MID, None, once='buff:%s:%s' % (nm, _when(None).get('day')),
                   ic=_gicon('buff:' + nm), rk='buff:' + nm)
    except Exception:
        _err('buff')


def on_trait(si, trait):
    try:
        nm = getattr(trait, '__name__', '') or ''
        t = TRAIT_MEM.get(nm)
        if t is None and _wants('trait:' + nm):          # 추억모드 만들기에서 더한 특성
            t = ('trait', (_gname('trait:' + nm) or nm) + ' 특성이 생김', MID, _gicon('trait:' + nm))
        if t is None:
            return
        kind, text, pw, ic0 = t
        ic = None
        try:
            ic = '%016x' % int(trait.icon.instance)
        except Exception:
            pass
        add_memory(si, kind, text, pw, None, once='trait:' + nm, ic=ic or ic0 or None, rk='trait:' + nm)
    except Exception:
        _err('trait')


def on_enroll(dt, major, univ):
    try:
        si = getattr(dt, '_sim_info', None) or getattr(dt, 'sim_info', None)
        if si is None:
            return
        un = (getattr(univ, '__name__', '') or str(univ)).lower()
        uko = next((v for k, v in UNIV_KO.items() if k in un), '대학')
        mn = getattr(major, '__name__', '') or ''
        mko = next((v for k, v in _DEG.items() if k.lower() in mn.lower()), '')
        add_memory(si, 'univ', '%s에 입학함%s' % (uko, ' (%s 전공)' % mko if mko else ''), STRONG, None,
                   once='univ:%s' % un, ref={'major': mn}, parts={'대학': uko, '전공': mko or ''})
    except Exception:
        _err('enroll')


try:                                                      # 직업: 시작·그만둠·해고·강등
    from careers.career_base import CareerBase

    def _after_start(self, r, *a, **k):
        load = k.get('is_load', a[0] if a else False)
        lvch = k.get('is_level_change', a[1] if len(a) > 1 else False)
        if not load and not lvch:
            on_career(self, 'start')
    _wrap(CareerBase, 'career_start', _after_start)
    _wrap(CareerBase, 'quit_career', lambda self, r, *a, **k: on_career(self, 'quit'))
    _wrap(CareerBase, 'fire', lambda self, r, *a, **k: on_career(self, 'fired'))
    _wrap(CareerBase, 'demote', lambda self, r, *a, **k: on_career(self, 'demote'))
except Exception:
    _err('inject career')

try:                                                      # 대학 입학
    from sims.university.degree_tracker import DegreeTracker

    def _after_enroll(self, r, *a, **k):
        on_enroll(self, k.get('major', a[0] if a else None), k.get('university', a[1] if len(a) > 1 else None))
    _wrap(DegreeTracker, 'enroll', _after_enroll)
except Exception:
    _err('inject university')

try:                                                      # 특성이 붙을 때 (졸업 특성·어린 시절 보상 특성)
    from traits.trait_tracker import TraitTracker

    def _after_trait(self, r, trait=None, *a, **k):
        si = getattr(self, '_sim_info', None)
        nm = getattr(trait, '__name__', '') if trait is not None else ''
        if si is not None and nm:
            _trait_seen(si, nm)
        if si is not None and nm and (nm in TRAIT_MEM or _wants('trait:' + nm)):
            on_trait(si, trait)
    _wrap(TraitTracker, '_add_trait', _after_trait)
except Exception:
    _err('inject trait')


# ---------- 0.29: 수첩에 '추억' 섹션 ----------
# 게임이 수첩을 열 때 보내는 묶음(NotebookView) 끝에 '추억' 카테고리를 하나 더 얹음.
#   세이브의 수첩 기록에는 아무것도 넣지 않음 → 모드를 빼도 세이브에 남는 것 없음
#   탭: 최근(새 것부터 30개) · 영유아 · 어린이 · 청소년 · 청년 · 중년 · 노년(시간순) — 추억이 있는 나이만
#   한 줄: 아이콘(배지 얹은 그림) + 제목 + 나이 ○○일차 / 누르면 날짜·함께한 심
#   배지 얹은 그림은 smsm_memories.package에 미리 합쳐 둔 것(mkpkg.py) — 아래 두 목록에 있는 조합만
NB_JOB = (
    '3e06dbdefd035ecf 66c54db88f7a7634 d0da0c62aabf7fa2 9d4fa16db95c0ae5 ba76325ac82682c8 1ac8bd86a56ac129 '
    '56cb427da830e086 f1df2221833f070f 32f2ce86c366f305 c416bf0abdb38640 63abff67b8d0999b 01c5c0a5791b9c56 '
    '43448eca45b5d215 8c0e5c1fa91cdf5b 18684c80ed25b623 e92891fa5e1ea302 0aabee9a9c7ee30f 8b41652c8e181d6a '
    'cfdb5c421e349223 463dc90d01ad3630 8388137b8528669a 7bdb42ccd3a3277a 0120f2e086e35949 9e78280b0849b0c0 '
    'bd1cf385f01ab89b 522114564493c1f7 a61fd65f7a9779a3 ced9330ec2c193e9 78d20350275692df cfb7ef4e157d0d6e '
    '1c4f8edfd4b2f46c 8ca3ac7b34f524ac 828398af6f6262ec 423f90204efe5f6e 9f6699766383dd89 7267bba53c1bb7cb '
    '50792c1c13e74d0c 13a60bc92bc1b9b5 a86cbb7614dc9bdb 630de6c0ec54af0d 10fa66fc80563c0f 27a43db7b8ad7d22 '
    '0ded987738a7636d 334cffe348815361 d968d6512ae835c1 a2e451bca819da65 7e10457cfc46f451 cd42def803375a86 '
    'cb67f431395fb587 26d5f889fcbd7bd2 8a7a9b7e77b47f86 f73997fbc20207ff 256fb74d835d2542 343f4b466405f180 '
    '25c2c2b5fde7b6ed aaa8c7bf0d5cfed3 e77b439e6b0277b9 f1133b14fb6c9332 092a9f9bfb1ef5ef 7e42e6299cd8def7 '
    'fdcf03b4cf03972d ff848a6ebc2daeec 6bb1b53e2dd17b1d 01feb863e57a7a67 05dcaedf2b7e0368 3dcf148e27d00945 '
    '3353d21e88bf6ba0 c3361b0775df369c ae9be3a31e8a9f9d e3067d02f329dbf1 3478431ee1fe6739 bd328d48cdec8e1f '
    'db872f748e42293d e8bd9466b7f321e0 a61ad80108f226ac 82469bde879f81d2 1f267aad226898c5 3414ad50774cf2ef '
    '0c884f4ad73918f6 5048182aeeb166d6 d717e7d6819945e0 48703ca42b34b38f c6423bc4458fa9ad d32344563021facd '
    '17b131133381dd3d 392bfafd15abdf4b bd8b5595b9d6e694 '
).split()
NB_TRAIT = (
    '072332b836adf10a e9210ace5b40e587 6d541e94076b4cf9 5e38e1d4cc1b384f 8a56c7f9ebe8db4b cfd751132b7f4196 '
    'cfc547bc4742a87a 9229515cd5c4a9d3 15d6a48ff9bafe98 09481da496b04a84 4ab232629d5e7db6 24cf8ef520a615e4 '
    '4dce48b2f0701a01 7f63b3f2735de877 27229779548db0d5 c8b3377565ce04eb 2b1d206a4bfd8f2c 7a49d224c850438e '
    '82bf68d5ee82ceba 2595025ece510ab8 819dd321c403d952 356d64a18923e423 cbbc4fd78a5f1f44 b7842facf4c42b0b '
    '8b841c91497034a5 b2cd732013bab94d 0187382390322d43 cbd1907eff85095e f2dcb0e1a0f4e79b ddc123abb83228aa '
    '6fd7020a04e1486b c4ec3e0a68620978 9b193440febf400e 68a9e44cbda95f97 e3530b4429967495 8a1e08a029947a27 '
    '1179a319fa04d640 21c06831f0fef59e e522161c9ae24cce 6191703e01cfd0a6 c237863f2f0e61ff 178ea788cccac349 '
    '4fef0318357ca706 47ffeedf30c4b115 24132068c93561df 98b632bd368e9ac4 551ab738daff3f65 d1819477f4137c2c '
    '8e3b16da70b2bbb4 e6b9a15e2d2e7ebd 197914e9e39704be 0f53b2a9a4b1d630 93012c7cddd2e971 253c73e11078a5ec '
    '0b36da98026abd70 dde2e438af29802a 8c1fe2e0cd652185 63acaac810315841 e33842a8723af16e a4832ee07d368dc7 '
    '32fe9ff397ddcf09 c86f1d9f8f5af50e af5db10d90d9a2aa 292bcad7db5961ac 64f6638948be6c91 3244956d97e7793e '
    'ca7e9f800e014016 42e4e5e4fd94f29d cbed2dda93f16edd '
).split()
NB_AGE = 'c5485d525f34bcf9 ca10865f1fddbf3e d435cebaf36bc698 be62795c4c1d04ac 810e3a4d4bf15fbc 566c5f2e67902290'.split()
NB_SELF = '78c32cb332eb7df4'                # 자아 발견
NB_ICON = 'smsm:notebook:icon'
NB_ICON_L = 'smsm:notebook:icon_large'
NB_ICON_T = 'smsm:notebook:tab'
NB_SUB = 0x0A510000                         # 탭 번호 시작 (게임·다른 모드와 안 겹치는 자리)
NB_RECENT = 30
NB_TABS = (('영유아', ('아기', '영아', '유아'), '9cbd2b5a99920c18'), ('어린이', ('어린이',), 'ca10865f1fddbf3e'),
           ('청소년', ('청소년',), 'd435cebaf36bc698'), ('청년', ('청년',), 'be62795c4c1d04ac'),
           ('중년', ('중년',), '810e3a4d4bf15fbc'), ('노년', ('노년',), '566c5f2e67902290'))
NB_NOPIC = '30f0846c783606f9'               # 게임의 '그림 없음' 라마
_NB = {'open': False, 'seen': set()}


def _nb_pairs():
    """배지를 얹어 둔 (아이콘, 배지) 조합"""
    s = set((a, b) for a in NB_JOB for b in JOB_BADGE.values())
    s.update((a, b) for a in NB_AGE for b in BDAY_BADGE.values())
    s.update((NB_SELF, t) for t in NB_TRAIT)
    return s


def _fnv64(s):
    h = 0xCBF29CE484222325
    for b in s.lower().encode('utf-8'):
        h = (h * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
        h ^= b
    return h


def _nb_badged(ic, ic2):
    return _fnv64('smsm:ic2:%s:%s' % (ic, ic2))


def _nb_esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def _nb_txt(s):
    return LocalizationHelperTuning.get_raw_text(s)


def _nb_icon(inst):
    from distributor.shared_messages import IconInfoData, create_icon_info_msg
    key = sims4.resources.get_resource_key(inst if isinstance(inst, int) else int(inst, 16), sims4.resources.Types.PNG)
    return create_icon_info_msg(IconInfoData(icon_resource=key))


def _nb_face(si):
    from distributor.shared_messages import IconInfoData, create_icon_info_msg
    return create_icon_info_msg(IconInfoData(obj_instance=si))


def _nb_age(w):
    return '%s %s일차' % (w['age'], w['aday']) if w.get('age') and w.get('aday') else w.get('age') or ''


def _nb_title(m):
    t = m.get('text') or ''
    if m.get('oname') and not m.get('named') and m['oname'] not in t:
        t += ' — ' + m['oname']
    return t


def _nb_row(m):
    """제목 + 나이. 한 줄에 안 들어가는 제목은 글씨를 줄이고, 두 줄도 넘으면 줄임(펼치면 다 보임)"""
    t = _nb_title(m)
    n = sum(1.0 if ord(c) > 0x2E7F else 0.55 for c in t)
    size, sub = (15, 11) if n <= 17 else (12, 10)
    if n > 40:
        t = t[:38].rstrip() + '…'
    a = _nb_age(m.get('when') or {})
    if m.get('est'):
        a += ' · 추정'
    s = "<font size='%d'>%s</font>" % (size, _nb_esc(t))
    return s + ("\n<font size='%d' color='#7A6A55'>%s</font>" % (sub, _nb_esc(a)) if a else '')


def _nb_day(w):
    """'1년차 봄 3일 20:47' · '게임 10일째'"""
    a = []
    if 'season' in w and w.get('year', 1) >= 1:
        a.append('%s%s %d일' % ('%d년차 ' % w['year'] if 'year' in w else '', w['season'], w.get('sday', 0)))
    if isinstance(w.get('day'), int):
        a.append('게임 %d일째' % w['day'] if w['day'] >= 1 else '게임 시작 %d일 전' % (1 - w['day']))
    s = ' · '.join(a)
    return s + (' ' + w['hm'] if w.get('hm') else '')


def _nb_list(si):
    """이 심의 추억 (smsm에서 고친 것까지) — 시간순. 나이가 없는 추억은 바로 앞 추억의 나이로 묶음"""
    d = _apply(_read(_DATA.get('slot')), list(_PEND), list(_DROP))
    r = d['sims'].get(str(si.sim_id))
    ms = sorted((r or {}).get('mem') or [], key=lambda m: (_mtick(m), m.get('t', 0)))
    out, age = [], None
    for m in ms:
        age = (m.get('when') or {}).get('age') or age
        out.append((age, m))
    return out


NB_OLDK = {'born': 'born_home', 'age': 'age_ya', 'breakup': 'dumped'}
_NBTXT = {}


def _nb_ic(m):
    """보여 줄 아이콘 — 지금 sscc 설정을 따름(smsm과 같음). 아이콘을 적기 전에 남은 옛 추억도 여기서 찾음
    사건이 정한 것(icf) > 만든 추억에서 고른 것 > 연결.json > 적힌 것 > 글로 찾은 이정표 > 기본"""
    k = m.get('kind') or ''
    ok = lambda x: x and x != NB_NOPIC
    if m.get('icf') and ok(m.get('ic')):
        return m['ic']
    ev = m.get('ev') or 'kind:' + k
    Ms = _RULES.get('idx', {}).get(ev) or []
    for M in [x for x in Ms if x.get('id') == m.get('mem')] or ([] if m.get('mem') else Ms):
        if ok(M.get('ic')):
            return M['ic']
    if ok(_ICO['map'].get(k)):
        return _ICO['map'][k]
    if ok(m.get('ic')):
        return m['ic']
    if not _NBTXT:                                         # '첫걸음' → 그 이정표
        _NBTXT.update((v, n) for n, v in GROW.items())
        _NBTXT.update((v[1], n) for n, v in LIFE.items())
    n = _NBTXT.get((m.get('text') or '').strip())
    if n and ok(_ICO['ms'].get(n)):
        return _ICO['ms'][n]
    ic = icon_for(k, m.get('ref')) or ICON_DEF.get(NB_OLDK.get(k))
    return ic if ok(ic) else None


def _nb_entry(e, m, n, si, pairs, pend):
    from distributor.rollback import ProtocolBufferRollback
    e.entry_message = _nb_txt(_nb_row(m))
    e.entry_id = n
    ic, ic2 = _nb_ic(m), m.get('ic2')
    if not ic2 and (m.get('kind') or '').startswith('age_') and (m.get('ref') or {}).get('bday') is not None:
        ic2 = BDAY_BADGE[1 if m['ref']['bday'] else 0]
    both = bool(ic2) and (ic, ic2) in pairs
    e.entry_icon = _nb_icon(_nb_badged(ic, ic2) if both else ic if ic else _fnv64(NB_ICON))
    e.new_entry = m.get('id') in pend and m.get('id') not in _NB['seen']
    e.is_sortable = False
    e.is_new_item_sortable = False
    who = None if m.get('who') == 'none' else si if m.get('who') == 'me' else _si(m['other']) if m.get('other') else None
    rows = []
    t = _nb_title(m)
    if sum(1.0 if ord(c) > 0x2E7F else 0.55 for c in t) > 40:
        rows.append((_nb_esc(t), None))
    day = _nb_day(m.get('when') or {})
    if day:
        rows.append((_nb_esc(day), None))
    if who is not None:
        rel = None
        if who is not si:
            try:
                rel = _relation(si, who)
            except Exception:
                pass
        rows.append((_nb_esc((rel + ' ' if rel else '') + _name(who)), _nb_face(who)))
    elif m.get('oname') and m.get('who') != 'none':        # 게임에서 사라진 심은 이름만
        rows.append((_nb_esc(m['oname']), None))
    if ic2 and not both:                                   # 합쳐 둔 그림이 없는 배지는 아래 줄에
        tr = (m.get('ref') or {}).get('trait')
        rows.append((_nb_esc((_gname('trait:' + tr) if tr else '') or t), _nb_icon(ic2)))
    if m.get('id') in pend:
        rows.append(("<font color='#A0703C'>게임을 저장하면 함께 저장돼요</font>", None))
    for text, icon in rows:
        with ProtocolBufferRollback(e.entry_list) as x:
            x.item_message = _nb_txt(text)
            x.item_count = 0
            x.item_total = 0
            x.new_item = False
            if icon is not None:
                x.item_icon = icon


def _nb_add(msg, si):
    """수첩 묶음에 '추억' 카테고리를 얹음"""
    from distributor.rollback import ProtocolBufferRollback
    from ui.notebook_tuning import NotebookEntryType
    _icons_load()                                          # sscc에서 방금 바꾼 아이콘도 바로
    ms = _nb_list(si)
    if not ms:
        return False
    tabs = [('최근', [m for a, m in reversed(ms)][:NB_RECENT], _fnv64(NB_ICON_T))]
    known = set()
    for name, ages, ic in NB_TABS:
        known.update(ages)
        L = [m for a, m in ms if a in ages]
        if L:
            tabs.append((name, L, ic))
    rest = [m for a, m in ms if a not in known]
    if rest:
        tabs.append(('그 밖', rest, _fnv64(NB_ICON_T)))
    pairs = _nb_pairs()
    pend = set(x[2].get('id') for x in _PEND)
    before = len(msg.categories)
    with ProtocolBufferRollback(msg.categories) as c:
        c.enum_name = 'SmsmMemories'
        c.category_name = _nb_txt('추억')
        c.category_icon = _nb_icon(_fnv64(NB_ICON))
        c.category_large_icon = _nb_icon(_fnv64(NB_ICON_L))
        if hasattr(c, 'display_subcategory_title'):
            c.display_subcategory_title = True
        n = 0
        for k, (name, L, ic) in enumerate(tabs):
            with ProtocolBufferRollback(c.subcategories) as s:
                s.subcategory_id = NB_SUB + k
                s.subcategory_name = _nb_txt(name)
                s.subcategory_icon = _nb_icon(ic)
                s.subcategory_tooltip = _nb_txt(name)
                if hasattr(s, 'entry_type'):
                    s.entry_type = NotebookEntryType.EXPANDABLE_DATA
                s.is_sortable = False
                s.is_new_entry_sortable = False
                for m in L:
                    n += 1
                    with ProtocolBufferRollback(s.entries) as e:
                        _nb_entry(e, m, n, si, pairs, pend)
    if len(msg.categories) <= before:
        return False
    _NB['seen'] |= pend
    if _NB['open']:                                        # '추억 보기'로 열면 바로 추억 쪽으로
        msg.selected_category_index = before
        msg.selected_subcategory_index = 0
        msg.open_page = True
    return True


def open_notebook(si):
    """수첩을 추억 쪽으로 바로 열기 — 추억이 없거나 수첩이 없는 심이면 False"""
    tr = getattr(si, 'notebook_tracker', None)
    if tr is None or not _NB.get('ok') or not _nb_list(si):
        return False
    _NB['open'], _NB['done'] = True, False
    try:
        tr.generate_notebook_information()
    finally:
        _NB['open'] = False
    return _NB['done']


try:
    from notebook.notebook_tracker import NotebookTrackerSimInfo as _NBT
    _nb_draw0 = _NBT.draw_temporary_entries
    _nb_seen0 = _NBT.mark_entry_as_seen

    def _nb_draw(self, notebook_msg, *a, **k):
        r = _nb_draw0(self, notebook_msg, *a, **k)
        try:
            if _LIVE[0]:
                _NB['done'] = _nb_add(notebook_msg, self._owner)
        except Exception:
            _err('notebook')
        return r

    def _nb_seen(self, subcategory_id, entry_id, *a, **k):
        if NB_SUB <= int(subcategory_id) < NB_SUB + 32:    # 추억 줄을 펼칠 때 오는 신호 — 게임 기록에서 찾지 않게
            return None
        return _nb_seen0(self, subcategory_id, entry_id, *a, **k)
    _NBT.draw_temporary_entries = _nb_draw
    _NBT.mark_entry_as_seen = _nb_seen
    _NB['ok'] = True
except Exception:
    _err('inject notebook')


# ---------- 추억 보기 (이번 판: 치트 창 `memories`) ----------
def show_memories_for(si, sim=None):
    try:
        c = services.client_manager().get_first_client()
        if c is not None and c.active_sim_info is si and open_notebook(si):     # 지금 고른 심은 수첩으로
            return
    except Exception:
        _err('open_notebook')
    d = _apply(_read(_DATA.get('slot')), list(_PEND), list(_DROP))    # smsm에서 고친 것까지
    r = d['sims'].get(str(si.sim_id))
    lines = []
    ms = sorted(r['mem'] if r else [], key=lambda m: (_mtick(m), m.get('t', 0)))
    for m in ms:
        o = (' — ' + m['oname']) if m.get('oname') else ''
        lines.append('%s\n   %s%s' % (_when_text(m.get('when', {})), m['text'], o))
    if _PEND:
        lines.append('\n(아직 저장 안 된 추억 %d개 — 게임을 저장하면 함께 저장돼요)' % len(_PEND))
    body = '\n'.join(lines) if lines else '아직 추억이 없어요.'
    from ui.ui_dialog import UiDialogOk
    owner = sim or si.get_sim_instance() or services.client_manager().get_first_client().active_sim
    dlg = UiDialogOk.TunableFactory().default(
        owner,
        text=lambda *a, **k: LocalizationHelperTuning.get_raw_text(body),
        title=lambda *a, **k: LocalizationHelperTuning.get_raw_text('%s의 추억' % _name(si)))
    dlg.show_dialog()


@sims4.commands.Command('memories', 'mem', command_type=sims4.commands.CommandType.Live)
def show_memories(_connection=None):
    try:
        client = services.client_manager().get_first_client()
        sim = client.active_sim if client else None
        if sim is not None:
            show_memories_for(sim.sim_info, sim)
    except Exception:
        _err('show_memories')
        sims4.commands.output('추억 보기 오류 — smsm_추억/오류.txt', _connection)


# ---------- 0.9: 게임 안에서 추억 창 열기 (심 메뉴 '추억 보기' / 치트 memwin) ----------
MEMWIN_URL = 'https://jjojjolonglong-sudo.github.io/smsm/?memwin=1'
_PS = r'''$ErrorActionPreference = 'SilentlyContinue'
$t = 'SMSM MEMORIES'
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public class SmsmWin {
  public delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EP f, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  public static IntPtr Find(string t) {
    IntPtr r = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(256); GetWindowText(h, s, 256);
      if (s.ToString().StartsWith(t)) { r = h; return false; } return true; }, IntPtr.Zero);
    return r; }
}
"@
$h = [SmsmWin]::Find($t)
if ($h -ne [IntPtr]::Zero) { [SmsmWin]::ShowWindow($h, 9) | Out-Null; [SmsmWin]::SetWindowPos($h, [IntPtr](-1), 0, 0, 0, 0, 0x43) | Out-Null; exit }
$paths = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
$exe = $paths | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $exe) { exit }
$wa = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$w = 380; $hh = [Math]::Min(700, $wa.Height - 80)
Start-Process $exe -ArgumentList @("--app=__URL__", "--window-size=$w,$hh", "--window-position=$($wa.Right - $w - 16),$($wa.Top + 60)")
for ($i = 0; $i -lt 60; $i++) {
  Start-Sleep -Milliseconds 250
  $h = [SmsmWin]::Find($t)
  if ($h -ne [IntPtr]::Zero) { [SmsmWin]::SetWindowPos($h, [IntPtr](-1), $wa.Right - $w - 16, $wa.Top + 60, $w, $hh, 0x40) | Out-Null; break }
}
'''
_VBS = 'CreateObject("WScript.Shell").Run "powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""__PS__""", 0, False\r\n'


def open_memwin():
    """추억 창 열기 — 이미 열려 있으면 앞으로 + 항상 위"""
    try:
        d = _dir()
        ps = os.path.join(d, '추억창.ps1')
        with open(ps, 'w', encoding='utf-8-sig', newline='\r\n') as f:
            f.write(_PS.replace('__URL__', MEMWIN_URL))
        vbs = os.path.join(d, '추억창.vbs')
        with open(vbs, 'w', encoding='utf-16') as f:          # 한글 경로가 깨지지 않게
            f.write(_VBS.replace('__PS__', ps.replace('/', '\\')))
        _live()
        os.startfile(vbs)
        return True
    except Exception:
        _err('open_memwin')
        return False


@sims4.commands.Command('memwin', command_type=sims4.commands.CommandType.Live)
def cmd_memwin(_connection=None):
    if not open_memwin():
        sims4.commands.output('추억 창을 못 열었어요 — smsm_추억/오류.txt', _connection)


try:                                                      # smsm_memories.package의 '추억 보기' 상호작용이 쓰는 클래스
    from interactions.base.immediate_interaction import ImmediateSuperInteraction

    class SmsmMemoriesInteraction(ImmediateSuperInteraction):
        def _run_interaction_gen(self, timeline):
            try:
                si = getattr(self.target, 'sim_info', None) or getattr(self.sim, 'sim_info', None)
                show_memories_for(si, self.sim)
            except Exception:
                _err('pie run (package)')
            return True
            yield
except Exception:
    _err('package class')


_PIE = {'done': False}
MEMWIN_GUID = 0x5D3A7C11E9A40001


def _pielog(t):
    try:
        with open(os.path.join(_dir(), '메뉴기록.txt'), 'a', encoding='utf-8') as f:
            f.write('%s  %s (v%s)\n' % (time.strftime('%Y-%m-%d %H:%M:%S'), t, VERSION))
    except Exception:
        pass


@sims4.commands.Command('memmenu', command_type=sims4.commands.CommandType.Live)
def cmd_memmenu(_connection=None):
    """메뉴가 안 뜰 때 어디서 막히는지 메뉴기록.txt에 적음"""
    out = []
    def step(name, fn):
        try:
            out.append('%s = %s' % (name, fn()))
        except Exception as e:
            out.append('%s ! %s: %s' % (name, type(e).__name__, e))
    try:
        cls = _PIE.get('cls')
        sim = services.client_manager().get_first_client().active_sim
        out.append('클래스 %s · 심 %s' % (cls, sim))
        from interactions.context import InteractionContext, InteractionSource
        from interactions.priority import Priority
        ctx = InteractionContext(sim, InteractionSource.PIE_MENU, Priority.High)
        for n in ('visible', 'allow_user_directed', 'debug', 'cheat', 'target_type', 'category', 'is_super', '_saveable'):
            step(n, lambda n=n: getattr(cls, n, '?'))
        step('목록에 있음', lambda: cls in tuple(sim.super_affordances(ctx)))
        step('object_sim 목록', lambda: cls in type(sim)._super_affordances)
        step('supports_affordance', lambda: sim.supports_affordance(cls))
        step('is_affordance_available', lambda: cls.is_affordance_available(context=ctx))
        step('test(자기)', lambda: cls.test(target=sim, context=ctx))
        step('aops(자기)', lambda: list(cls.potential_interactions(sim, ctx)))
        step('심 메뉴 후보에 있음', lambda: any(getattr(a, 'affordance', None) is cls for a in sim.potential_interactions(ctx)))
        step('불러올 때 붙임', lambda: _PIE.get('at_load'))
        step('이름', lambda: cls.display_name())
    except Exception as e:
        out.append('! %s: %s' % (type(e).__name__, e))
    _pielog('진단\n    ' + '\n    '.join(str(x)[:400] for x in out))
    sims4.commands.output('메뉴기록.txt에 적었어요', _connection)


def _sim_tuning():
    """object_sim(14965) 튜닝 클래스 — 부지가 없을 때도 되게 types에서 바로 꺼냄 (OBJECT 관리자의 get은 부지가 있어야 함)"""
    try:
        from sims4.resources import Types, get_resource_key
        return services.get_instance_manager(Types.OBJECT).types.get(get_resource_key(14965, Types.OBJECT))
    except Exception:
        return None


def _attach(cls, at_load, how):
    """심 메뉴 목록(object_sim)에 붙임"""
    try:
        sim_t = None
        try:
            c = services.client_manager().get_first_client() if not at_load else None
            a = c.active_sim if c else None
            if a is not None:
                sim_t = type(a)                                            # 심 오브젝트 튜닝 클래스
        except Exception:
            pass
        if sim_t is None:
            sim_t = _sim_tuning()
        if sim_t is None:
            _PIE['done'] = False
            _err('pie: 심 클래스를 못 찾음')
            return
        sim_t._super_affordances = tuple(x for x in sim_t._super_affordances
                                         if getattr(x, '__name__', '') not in ('smsm_MemoriesWindow', 'smsm_MemoriesView')) + (cls,)
        _PIE['cls'] = cls
        _PIE['at_load'] = at_load

        _pielog(('[불러올 때] ' if at_load else '[부지 들어갈 때] ') + '붙임: %s · %s · 심 메뉴 %d개' % (
            how, getattr(cls, '__name__', cls), len(sim_t._super_affordances)))
    except Exception:
        _err('pie attach')


def _inject_pie(at_load=False):
    """심을 누르면 나오는 메뉴에 '추억 보기' — 게임에 있는 즉시 상호작용을 본떠 만듦.
    게임이 심을 만들기 전(튜닝 불러올 때)에 붙여야 메뉴에 나옴 → 0.13부터 불러올 때 붙임"""
    if _PIE['done']:
        return
    _PIE['done'] = True
    try:
        from sims4.resources import Types, get_resource_key
        from event_testing.results import TestResult
        mgr = services.get_instance_manager(Types.INTERACTION)
        cls = mgr.get(MEMWIN_GUID)                    # smsm_memories.package에 든 상호작용 (있으면 그것을 씀)
        if cls is not None and getattr(cls, '__name__', '') != 'smsm_MemoriesWindow':
            _PIE['pkg'] = True
            return _attach(cls, at_load, '패키지')
        base = None
        for g in (169368, 169370):                    # sim_Add/Remove_CTCaregiver (기본 게임, 즉시 상호작용)
            base = mgr.get(g)
            if base is not None:
                break
        if base is None:
            _err('pie: base 없음')
            return

        def _run(self, timeline):
            try:
                si = getattr(self.target, 'sim_info', None) or self.target
                show_memories_for(si, getattr(self, 'sim', None))
            except Exception:
                _err('pie run')
            return True
            yield

        def _test(cls, target, context, **kw):
            if not _PIE.get('tested'):
                _PIE['tested'] = True
                _pielog('메뉴 검사가 불렸어요 (대상 %s)' % type(target).__name__)
            return TestResult.TRUE

        attrs = {
            'display_name': lambda *a, **k: LocalizationHelperTuning.get_raw_text('추억 보기'),
            '_run_interaction_gen': _run,
            '_test': classmethod(_test),
            'allow_autonomous': False,
            'guid64': MEMWIN_GUID,
            'category': None,
            'debug': False, 'cheat': False, 'automation': False,       # 기본이 디버그용이면 숨겨짐 → 끔
            'visible': True, 'allow_user_directed': True,
        }
        for nm in ('tests', 'test_globals', 'test_autonomous'):
            try:
                from event_testing.tests import TestList
                attrs[nm] = TestList()
            except Exception:
                pass
        cls = type('smsm_MemoriesWindow', (base,), attrs)
        key = get_resource_key(MEMWIN_GUID, Types.INTERACTION)
        try:
            mgr._tuned_classes[key] = cls
        except Exception:
            _err('pie: register')
        _attach(cls, at_load, '만든 것 ' + base.__name__)
    except Exception:
        _err('inject pie')


try:                                                      # 게임이 튜닝을 불러올 때 심 메뉴에 붙임 (심이 만들어지기 전)
    from sims4.tuning.instance_manager import InstanceManager
    from sims4.resources import Types as _T
    _orig_ldci = InstanceManager.load_data_into_class_instances

    def _ldci(self, *a, **k):
        r = _orig_ldci(self, *a, **k)
        try:
            t = getattr(self, 'TYPE', None)
            if t in (_T.OBJECT, _T.INTERACTION):
                _PIE.setdefault('loaded', set()).add(t)
            if len(_PIE.get('loaded', ())) == 2 and not _PIE['done'] and _sim_tuning() is not None:
                _inject_pie(at_load=True)          # 둘 다 다 불러온 뒤에 (먼저 붙이면 튜닝이 덮어씀)
        except Exception:
            _err('pie: 불러올 때')
        return r
    InstanceManager.load_data_into_class_instances = _ldci
except Exception:
    _err('inject instance manager')
