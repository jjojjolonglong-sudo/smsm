"""smsm_memories.package 만들기 — 심 메뉴 '추억 보기' 상호작용 튜닝 + 글(STBL) + 수첩 그림(0.29)
python3 mkpkg.py <나갈 파일> <smsm_공용/아이콘 폴더>
수첩 그림 = 추억 아이콘 2개 + 배지를 얹은 아이콘(직업×사건, 나이×생일, 자아 발견×특성). 조합 목록은 smsm_mem.py의 NB_*"""
import io, os, re, struct, sys

def fnv32(s):
    h = 0x811C9DC5
    for b in s.lower().encode():
        h = (h * 0x01000193) & 0xFFFFFFFF; h ^= b
    return h

def fnv64(s):
    h = 0xCBF29CE484222325
    for b in s.lower().encode():
        h = (h * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF; h ^= b
    return h

GUID = 0x5D3A7C11E9A40001
KEY = fnv32('smsm:memories_view') | 0x80000000
TEXT = '추억 보기'

xml = f'''<?xml version="1.0" encoding="utf-8"?>
<I c="SmsmMemoriesInteraction" i="interaction" m="smsm_mem" n="smsm_MemoriesView" s="{GUID}">
  <T n="allow_autonomous">False</T>
  <T n="allow_user_directed">True</T>
  <T n="display_name">0x{KEY:08X}<!--{TEXT}--></T>
  <L n="interaction_category_tags">
    <E>Interaction_All</E>
  </L>
  <T n="pie_menu_priority">3</T>
  <T n="visible">True</T>
</I>
'''.encode('utf-8')

def stbl(entries):
    body = b''; total = 0
    for k, t in entries:
        b = t.encode('utf-8')
        body += struct.pack('<IBH', k, 0, len(b)) + b
        total += len(b) + 1
    return b'STBL' + struct.pack('<HBQHI', 5, 0, len(entries), 0, total) + body

res = [(0xE882D22F, 0, GUID, xml)]                       # 상호작용 튜닝
base = fnv64('smsm:memories_strings') & 0x00FFFFFFFFFFFFFF
for loc in range(0x00, 0x13):                            # 모든 언어 칸에 같은 글 (한국어 게임에서 보이게)
    res.append((0x220557DA, 0x80000000, (loc << 56) | base, stbl([(KEY, TEXT)])))

PNG = 0x2F7D0004
HERE = os.path.dirname(os.path.abspath(__file__))

def badge_png(big, small, left=False, size=96):
    """아이콘 오른쪽 아래(left면 왼쪽 아래)에 배지 — smsm 타임라인처럼 배지에 흰 테를 둘러 구분"""
    from PIL import Image, ImageFilter
    def load(p, n):
        im = Image.open(p).convert('RGBA')
        im.thumbnail((n, n), Image.LANCZOS) if max(im.size) > n else None
        k = n / max(im.size)
        # 투명한 곳의 색이 가장자리에 번지지 않게 알파를 곱한 채로 크기 조절
        return im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
    c = Image.new('RGBA', (size, size))
    a = load(big, size - 8)
    c.alpha_composite(a, ((size - 8 - a.width) // 2 + (8 if left else 0), (size - 8 - a.height) // 2))
    n = round(size * .44)
    b = load(small, n)
    lay = Image.new('RGBA', (size, size))
    lay.alpha_composite(b, ((2 if left else size - 2 - n) + (n - b.width) // 2, size - 2 - n + (n - b.height) // 2))
    al = lay.getchannel('A')
    rim = al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6))
    w = Image.new('RGBA', (size, size), (255, 255, 255, 255)); w.putalpha(rim)
    c.alpha_composite(w); c.alpha_composite(lay)
    f = io.BytesIO(); c.save(f, 'PNG'); return f.getvalue()

def notebook_images(folder):
    src = open(os.path.join(HERE, 'smsm_mem.py'), encoding='utf-8').read()
    ns = {}
    for n in ('NB_JOB', 'NB_TRAIT', 'NB_AGE', 'NB_SELF', 'JOB_BADGE', 'BDAY_BADGE'):       # 모드가 아는 조합을 그대로 읽음
        m = re.search(r'^%s = .*?(?=^\S(?<!\)))' % n, src, re.S | re.M)
        exec(m.group(0), ns)
    pairs = [(a, b) for a in ns['NB_JOB'] for b in ns['JOB_BADGE'].values()]
    pairs += [(a, b) for a in ns['NB_AGE'] for b in ns['BDAY_BADGE'].values()] + [(ns['NB_SELF'], t) for t in ns['NB_TRAIT']]
    pairs = list(dict.fromkeys(pairs))
    out = [(PNG, 0, fnv64('smsm:notebook:icon'), open(os.path.join(HERE, '추억아이콘.png'), 'rb').read()),
           (PNG, 0, fnv64('smsm:notebook:icon_large'), open(os.path.join(HERE, '추억아이콘_큰.png'), 'rb').read())]
    P = lambda i: os.path.join(folder, i + '.png')
    for a, b in pairs:
        out.append((PNG, 0, fnv64('smsm:ic2:%s:%s' % (a, b)), badge_png(P(a), P(b), a in ns['NB_JOB'])))   # 직업 그림은 오른쪽 아래에 분야 표시가 있어서 왼쪽에
    return out

if len(sys.argv) > 2:
    res += notebook_images(sys.argv[2])

def dbpf(res):
    parts = []; ix = []; off = 96
    for t, g, i, d in res:
        ix.append(struct.pack('<IIIIIIIHH', t, g, i >> 32, i & 0xFFFFFFFF, off, len(d) | 0x80000000, len(d), 0, 1))
        parts.append(d); off += len(d)
    data = b''.join(parts); idx = b''.join(ix)
    idx = struct.pack('<I', 0) + idx
    h = bytearray(96)
    h[0:4] = b'DBPF'
    struct.pack_into('<II', h, 4, 2, 1)
    struct.pack_into('<I', h, 36, len(res))
    struct.pack_into('<I', h, 44, len(idx))
    struct.pack_into('<I', h, 60, 3)
    struct.pack_into('<Q', h, 64, 96 + len(data))
    return bytes(h) + data + idx

out = sys.argv[1] if len(sys.argv) > 1 else 'smsm_memories.package'
open(out, 'wb').write(dbpf(res))
print('ok', out, len(res), hex(KEY))
