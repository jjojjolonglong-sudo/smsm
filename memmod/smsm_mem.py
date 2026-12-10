# smsm 추억 모드 — 0.3 (2026-12-11)
# 첫 묶음: 탄생·성장 · 가족 · 관계
# 기록 파일: Documents/Electronic Arts/The Sims 4/smsm_추억/<세이브 번호>.json   (smsm 앱도 이 파일을 읽음)
# 오류: 같은 폴더 오류.txt / 처음 보는 관계 표시 이름: 기록_시험.txt
# 추억 보기(이번 판): 치트 창(Ctrl+Shift+C)에 memories
import os, json, time, traceback

import services
import sims4.commands
from event_testing.test_events import TestEvent
from sims4.localization import LocalizationHelperTuning

VERSION = '0.3'
AGE_KO = {1: '아기', 128: '영아', 2: '유아', 4: '어린이', 8: '청소년', 16: '청년', 32: '중년', 64: '노년'}
SEASON_KO = {'SPRING': '봄', 'SUMMER': '여름', 'FALL': '가을', 'WINTER': '겨울'}
STRONG, MID, WEAK = 3, 2, 1

# ---------- 성장 발달(영아·유아·어린이) 이정표 이름 ----------
GROW = {
    'infantMilestones_Generic_BirthAtHospital': '병원에서 태어남',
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
    'lifeMilestone_Toddler_ArtAppreciation': '처음 그림을 감상함', 'lifeMilestone_Toddler_AskedWhy': '처음 "왜?"라고 물음',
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
# 이정표로 받는 '처음' 사건(상대 없음)
LIFE = {}

# ---------- 관계 표시 → 추억 ----------
# (종류, 글, 세기, 한 번만 기준) — 'pair' 같은 상대와 한 번, 'day' 같은 상대와 하루 한 번
BITS = {
    'HasBeenFriends': ('friend', '처음으로 친구가 됨', MID, 'pair'),
    'friendship-bff': ('bff', '단짝이 됨', MID, 'pair'),
    'friendship-bff_BromanticPartner': ('bff', '단짝이 됨', MID, 'pair'),
    'friendship-bff_Evil': ('bff', '단짝이 됨', MID, 'pair'),
    'HaveBeenRomantic': ('love', '사랑에 빠짐', STRONG, 'pair'),
    'romantic-Significant_Other': ('lover', '연인이 됨', MID, 'day'),
    'romantic-Engaged': ('engage', '약혼함', STRONG, 'day'),
    'romantic-Married': ('marry', '결혼함', STRONG, 'day'),
    'romantic-Divorced': ('divorce', '이혼함', STRONG, 'day'),
    'romantic-Broken_Up': ('breakup', '헤어짐', STRONG, 'day'),
    'romantic-Broken_Up_Engaged': ('breakup', '파혼함', STRONG, 'day'),
    'romantic_FirstKiss': ('kiss', '첫 키스', MID, 'pair'),
    'romantic-HaveDoneWooHoo': ('woohoo', '첫 관계', MID, 'pair'),
    'Khlas:Relationship_HadSexWith': ('woohoo', '첫 관계', MID, 'pair'),   # WickedWhims 애니메이션 팩 쪽 표시
    'ShortTermBits_Arguments_HadArgument': ('fight', '싸움', WEAK, 'day'),
    'lifeMilestoneBit_JustCaughtSimCheating': ('cheated_on', '바람피운 걸 알게 됨', STRONG, 'day'),
    'lifeMilestoneBit_JustCaughtCheatingBySim': ('caught', '바람피우다 들킴', MID, 'day'),
    'romantic_Target_CheatedWith_Actor': ('affair', '바람을 피움', MID, 'pair'),
    'romantic-Widow': ('widow', '배우자를 잃음', STRONG, 'pair'),
    'romantic-Widower': ('widow', '배우자를 잃음', STRONG, 'pair'),
    'romantic_Target_LeftTheAlterOf_Actor': ('jilted', '결혼식장에서 버림받음', STRONG, 'day'),
}
# 상호작용 결과로 받는 것: 이름 앞부분 → (실패할 때 [건 쪽, 받은 쪽], 성공할 때 [건 쪽, 받은 쪽])
ASKS = (
    ('mixer_social_AskToBeBoyfriend', (('ask_no', '연인이 되자고 했다가 거절당함', STRONG), ('ask_refuse', '연인이 되자는 말을 거절함', MID)), None),
    ('mixer_social_AskToBeGirlfriend', (('ask_no', '연인이 되자고 했다가 거절당함', STRONG), ('ask_refuse', '연인이 되자는 말을 거절함', MID)), None),
    ('mixer_social_Propose_targeted_romance', (('propose_no', '청혼했다가 거절당함', STRONG), ('propose_refuse', '청혼을 거절함', MID)), None),
    ('mixer_social_AskToBeBestFriends', (('bff_no', '단짝이 되자고 했다가 거절당함', MID), None), None),
    ('mixer_social_BreakUp_targeted', None, ('dump', 'dumped')),
)
LIFE_FIRST = {'kiss': ('인생 첫 키스', STRONG), 'woohoo': ('인생 첫 관계', STRONG)}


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


_DATA = {'slot': None}
_FRESH = [True]          # 집을 막 불러왔을 때만 True — 놀다가 슬롯 번호가 바뀌면(새 게임을 처음 저장·다른 이름으로 저장) 기록을 들고 감


def _load():
    s = _slot()
    if _DATA.get('slot') == s:
        return _DATA
    if _DATA.get('slot') and not _FRESH[0] and s != 'unknown':
        _DATA['slot'] = s
        _DATA['from'] = _DATA.get('from') or []
        _save()
        return _DATA
    _FRESH[0] = False
    _DATA.clear()
    _DATA.update({'slot': s, 'v': 2, 'sims': {}, 'snap': {}})
    p = os.path.join(_dir(), s + '.json')
    if os.path.exists(p):
        try:
            with open(p, encoding='utf-8') as f:
                d = json.load(f)
            _DATA['sims'] = d.get('sims', {})
            _DATA['snap'] = d.get('snap', {})
        except Exception:
            _err('load')
    return _DATA


def _save():
    d = _load()
    d['saved'] = time.strftime('%Y-%m-%d %H:%M:%S')
    p = os.path.join(_dir(), d['slot'] + '.json')
    with open(p + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(p + '.tmp', p)


# ---------- 날짜 ----------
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
                w['aday'] = int(si.age_progress) + 1
            except Exception:
                pass
    except Exception:
        _err('when')
    return w


def _when_text(w):
    a = []
    if 'season' in w:
        a.append('%s%s %d일' % ('%d년차 ' % w['year'] if 'year' in w else '', w['season'], w.get('sday', 0)))
    if 'day' in w:
        a.append('게임 %d일째' % w['day'])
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
    r['name'] = _name(si)
    return r


def add_memory(si, kind, text, power, other=None, once=None, notify=True):
    """once: 'pair' 같은 상대와 한 번 · 'day' 같은 상대와 하루 한 번 · 'ever' 평생 한 번 · 그 밖의 글이면 그 열쇠로 한 번"""
    if not _played(si):
        return False
    r = _rec(si)
    w = _when(si)
    oid = str(other.sim_id) if other is not None else ''
    key = None
    if once == 'pair':
        key = '%s:%s' % (kind, oid)
    elif once == 'day':
        key = '%s:%s:%s' % (kind, oid, w.get('day'))
    elif once == 'ever':
        key = kind
    elif once:
        key = once
    if key and any(m.get('key') == key for m in r['mem']):
        return False
    if kind == 'breakup' and other is not None:                  # 상호작용에서 먼저 '차임·찼음'을 받았으면 그걸로
        for m in r['mem']:
            if m.get('kind') in ('dump', 'dumped') and m.get('other') == oid and m.get('when', {}).get('day') == w.get('day'):
                return False
    m = {'kind': kind, 'text': text, 'p': power, 'when': w, 't': round(time.time())}
    if other is not None:
        m['other'] = oid
        m['oname'] = _name(other)
    if key:
        m['key'] = key
    r['mem'].append(m)
    _save()
    if notify and power >= MID:
        _notify('추억', '%s · %s%s' % (_name(si), text, (' — ' + m['oname']) if 'oname' in m else ''))
    return True


def _has_kind(si, kind):
    r = _load()['sims'].get(str(si.sim_id))
    return bool(r and any(m.get('kind') == kind for m in r['mem']))


def _notify(title, text):
    try:
        from ui.ui_dialog_notification import UiDialogNotification
        client = services.client_manager().get_first_client()
        owner = client.active_sim if client else None
        n = UiDialogNotification.TunableFactory().default(
            owner,
            text=lambda *a, **k: LocalizationHelperTuning.get_raw_text(text),
            title=lambda *a, **k: LocalizationHelperTuning.get_raw_text(title))
        n.show_dialog()
    except Exception:
        _err('notify')


# ---------- 관계 ----------
def on_bit(si, bname, other):
    info = BITS.get(bname)
    if info is None:
        low = bname.lower()
        if ('cheat' in low or 'woohoo' in low or 'sex' in low or 'romantic' in low or 'ww_' in low or 'reject' in low) and not low.startswith('romanticcombo'):
            _log_new('관계 표시', bname)
        return
    kind, text, power, once = info
    if kind in LIFE_FIRST and not _has_kind(si, kind):
        text, power = LIFE_FIRST[kind]          # 그 심의 인생 첫 번째
    add_memory(si, kind, text, power, other, once=once)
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
                add_memory(c, 'p_remarry', '%s가 재혼함' % rel, STRONG, partner, once='p_remarry:' + pair)
        else:
            if both:
                add_memory(c, 'p_divorce', '부모님이 이혼함', STRONG, None, once='p_divorce:' + pair)
            else:
                add_memory(c, 'p_divorce', '%s가 이혼함' % rel, MID, partner, once='p_divorce:' + pair)


# ---------- 출생·임신·죽음 ----------
def on_born(parent, babies):
    for b in babies:
        if b is None:
            continue
        ps = [_si(x) for x in _parents(b)] or [parent]
        pn = ' · '.join(_name(p) for p in ps if p is not None)
        add_memory(b, 'born', '태어남' + (' (부모: %s)' % pn if pn else ''), STRONG, None, once='born', notify=False)
        done = set()
        for p in ps:
            if p is None:
                continue
            if int(p.sim_id) not in done:
                done.add(int(p.sim_id))
                add_memory(p, 'child_born', '아이가 태어남', STRONG, b, once='child_born:%s' % b.sim_id)
            for gp in _parents(p):                               # 조부모 → 손주
                g = _si(gp)
                if g is not None and gp not in done:
                    done.add(gp)
                    add_memory(g, 'grandchild_born', '손주가 태어남', MID, b, once='gc_born:%s' % b.sim_id)
            for sb in _siblings(p):                              # 부모의 형제자매 → 조카
                s = _si(sb)
                if s is not None and sb not in done:
                    done.add(sb)
                    add_memory(s, 'nephew_born', '조카가 태어남', MID, b, once='nb:%s' % b.sim_id)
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
                    t = '동생이 태어남'
                elif _female(p):
                    t = '동생이 태어남 (이부)'
                else:
                    t = '동생이 태어남 (이복)'
                done.add(cid)
                add_memory(c, 'sibling_born', t, STRONG, b, once='sb:%s' % b.sim_id)


def on_adopted(parent, child):
    if child is None:
        return
    ps = [_si(x) for x in _parents(child)] or [parent]
    if parent is not None and parent not in ps:
        ps.append(parent)
    pn = ' · '.join(_name(p) for p in ps if p is not None)
    add_memory(child, 'adopted', '입양됨' + (' (부모: %s)' % pn if pn else ''), STRONG, None, once='adopted')
    done = set()
    for p in ps:
        if p is None or int(p.sim_id) in done:
            continue
        done.add(int(p.sim_id))
        add_memory(p, 'adopt', '아이를 입양함', STRONG, child, once='adopt:%s' % child.sim_id)
        for cid in _children(p):
            c = _si(cid)
            if c is None or cid == int(child.sim_id) or cid in done:
                continue
            done.add(cid)
            add_memory(c, 'sibling_adopted', '입양으로 형제자매가 생김', MID, child, once='sa:%s' % child.sim_id)


def on_interaction(si, inter):
    try:
        nm = inter.affordance.__name__
    except Exception:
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
            add_memory(si, ok[0], '이별을 고함', STRONG, other, once='day')
            add_memory(other, ok[1], '차임', STRONG, si, once='day')
            for x, y in ((si, other), (other, si)):                 # 먼저 들어간 '헤어짐'은 지움
                r = _load()['sims'].get(str(x.sim_id))
                if r:
                    d = _when(x).get('day')
                    r['mem'] = [m for m in r['mem'] if not (m.get('kind') == 'breakup' and m.get('other') == str(y.sim_id) and m.get('when', {}).get('day') == d)]
            _save()
        return


def _alien(si):
    try:
        return any('alien' in t.__name__.lower() for t in si.trait_tracker.equipped_traits)
    except Exception:
        return False


def on_pregnant(si, partner):
    if partner is None:
        add_memory(si, 'pregnant_science', '과학의 힘으로 아기를 가짐', STRONG, None, once='day')
    elif _alien(partner) and not _alien(si):
        add_memory(si, 'pregnant_alien', '외계인 아이를 임신함', STRONG, None, once='day')
    else:
        add_memory(si, 'pregnant', '임신함', STRONG, partner, once='day')


def on_death(dead):
    if dead is None:
        return
    add_memory(dead, 'died', '세상을 떠남', STRONG, None, once='died', notify=False)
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
                add_memory(me, 'family_died', '%s가 세상을 떠남' % rel, STRONG, dead, once='fd:%s' % dead.sim_id)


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
    return any(m.get('kind') in ('born', 'adopted') and today - m.get('when', {}).get('day', -99) <= 1 for m in r['mem'])


def refresh_households():
    d = _load()
    old = d.get('snap') or {}
    cur = _played_now()
    if not old:
        d['snap'] = cur
        _save()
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
                add_memory(si, 'join', '새 가족과 살게 됨' + (' (%s)' % v[2] if v[2] else ''), MID, None, once='day')
                for m in mates:
                    add_memory(_si(m), 'mate_in', '동거인이 생김', MID, si, once='day')
            elif o[0] != v[0]:
                was = by_hh_old.get(v[0], set())
                if was - {sid}:
                    add_memory(si, 'merge', '합가함' + (' (%s)' % v[2] if v[2] else ''), MID, None, once='day')
                else:
                    add_memory(si, 'split', '분가함', MID, None, once='day')
                for m in (by_hh_old.get(o[0], set()) - {sid}):
                    if m in cur and cur[m][0] == o[0]:
                        add_memory(_si(m), 'mate_out', '동거인이 떠남', MID, si, once='day')
                for m in ([] if _fresh_member(si) else (was - {sid})):
                    if m in cur and cur[m][0] == v[0]:
                        add_memory(_si(m), 'mate_in', '동거인이 생김', MID, si, once='day')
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
                    add_memory(_si(m), 'mate_out', '동거인이 떠남', MID, si, once='day')
    except Exception:
        _err('refresh_households')
    d['snap'] = cur
    _save()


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
                if sim_info is not None and int(sim_info.age) not in (1, 128):
                    a = AGE_KO.get(int(sim_info.age), str(sim_info.age))
                    add_memory(sim_info, 'age', '%s이 됨' % a, MID, None, once='age:%s' % a)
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
            elif event == TestEvent.SimDeathTypeSet:
                on_death(sim_info)
            elif event in (TestEvent.HouseholdChanged, TestEvent.SimHomeZoneChanged):
                _later_refresh()
        except Exception:
            _err('handle_event %s' % event)


_HANDLER = _Handler()
EVENTS = (TestEvent.AgedUp, TestEvent.AddRelationshipBit, TestEvent.OffspringCreated, TestEvent.SimDeathTypeSet,
          TestEvent.HouseholdChanged, TestEvent.SimHomeZoneChanged, TestEvent.ChildAdopted, TestEvent.InteractionComplete)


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


try:
    from zone import Zone
    _orig_loaded = Zone.on_loading_screen_animation_finished

    def _on_loaded(self, *a, **k):
        r = _orig_loaded(self, *a, **k)
        try:
            _DATA['slot'] = None
            _FRESH[0] = True
            _register()
            _LIVE[0] = True
            refresh_households()
            d = _load()
            n = sum(len(v['mem']) for v in d['sims'].values())
            _notify('추억 모드 %s' % VERSION, '켜졌어요 · 이 세이브 추억 %d개 (치트 창에 memories)' % n)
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
            org = str(a[0] if a else k.get('pregnancy_origin', '')).upper()
            if 'SCIENCE' in org:
                other = None
            if me is not None:
                on_pregnant(me, other if other is not me else None)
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
        if nm in GROW:
            add_memory(si, 'grow', GROW[nm], WEAK, None, once='ms:' + nm)
        elif nm in LIFE:
            kind, text, power = LIFE[nm]
            add_memory(si, kind, text, power, None, once='day')
        elif nm.startswith('infantMilestones_') or nm.startswith('lifeMilestone_Toddler_'):
            _log_new('성장 이정표', nm)
    _wrap(DevelopmentalMilestoneTracker, 'unlock_milestone', _after_ms)
except Exception:
    _err('inject milestones')


# ---------- 추억 보기 (이번 판: 치트 창 `memories`) ----------
def show_memories_for(si, sim=None):
    r = _load()['sims'].get(str(si.sim_id))
    lines = []
    ms = sorted(r['mem'] if r else [], key=lambda m: (m.get('when', {}).get('day', 0), m.get('when', {}).get('hm', ''), m.get('t', 0)))
    for m in ms:
        o = (' — ' + m['oname']) if m.get('oname') else ''
        lines.append('%s\n   %s%s' % (_when_text(m.get('when', {})), m['text'], o))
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
