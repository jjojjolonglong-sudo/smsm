"""smsm_memories.package 만들기 — 심 메뉴 '추억 보기' 상호작용 튜닝 + 글(STBL) + 수첩 그림(0.29)
python3 mkpkg.py <나갈 파일> <smsm_공용/아이콘 폴더>
수첩 그림 = 추억 아이콘 2개 + 배지를 얹은 아이콘(직업×사건, 나이×생일, 자아 발견×특성). 조합 목록은 smsm_mem.py의 NB_*"""
import io, os, re, struct, sys, zlib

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

IMG = 0x00B2D882        # 게임이 읽는 그림 종류 = DDS(DST5). PNG(0x2F7D0004)로 넣으면 '그림 없음' 라마가 나옴
HERE = os.path.dirname(os.path.abspath(__file__))

def dst5(im):
    """RGBA 그림 → 게임 모드들이 쓰는 DST5 (DXT5 블록을 네 갈래로 모은 것, 밉맵 하나)"""
    import numpy as np
    from PIL import Image, ImageFilter
    w, h = im.size
    # 투명한 곳에 가까운 색을 채워 가장자리에 검은 테가 생기지 않게
    a = im.getchannel('A'); base = im.copy()
    for r in (1, 2, 4, 8):
        b = base.convert('RGBa').filter(ImageFilter.GaussianBlur(r)).convert('RGBA')
        b.alpha_composite(base); base = b
    rgb = base.convert('RGB').convert('RGBA'); rgb.putalpha(a)
    keep = np.asarray(base)[..., :3]; arr = np.dstack([keep, np.asarray(a)]).astype('uint8')
    f = io.BytesIO(); Image.fromarray(arr, 'RGBA').save(f, 'DDS', pixel_format='DXT5')
    b = np.frombuffer(f.getvalue()[128:], 'uint8').reshape(-1, 16)
    head = bytearray(128); head[0:4] = b'DDS '
    struct.pack_into('<7I', head, 4, 124, 0x81007, h, w, w * h, 0, 1)
    struct.pack_into('<2I', head, 76, 32, 4); head[84:88] = b'DST5'; struct.pack_into('<I', head, 108, 0x1000)
    return bytes(head) + b[:, 0:2].tobytes() + b[:, 8:12].tobytes() + b[:, 2:8].tobytes() + b[:, 12:16].tobytes()

def own(name, size):
    from PIL import Image
    im = Image.open(os.path.join(HERE, name)).convert('RGBA')
    return dst5(im.convert('RGBa').resize((size, size), Image.LANCZOS).convert('RGBA') if im.width != size else im)

def badge_img(big, small, left=False, size=64):
    """아이콘 오른쪽 아래(left면 왼쪽 아래)에 배지 — smsm 타임라인처럼 배지에 흰 테를 둘러 구분"""
    from PIL import Image, ImageFilter
    def load(p, n):
        im = Image.open(p).convert('RGBA')
        im.thumbnail((n, n), Image.LANCZOS) if max(im.size) > n else None
        k = n / max(im.size)
        # 투명한 곳의 색이 가장자리에 번지지 않게 알파를 곱한 채로 크기 조절
        return im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
    c = Image.new('RGBA', (size, size))
    a = load(big, size - 5)
    c.alpha_composite(a, ((size - 5 - a.width) // 2 + (5 if left else 0), (size - 5 - a.height) // 2))
    n = round(size * .46)
    b = load(small, n)
    lay = Image.new('RGBA', (size, size))
    lay.alpha_composite(b, ((1 if left else size - 1 - n) + (n - b.width) // 2, size - 1 - n + (n - b.height) // 2))
    al = lay.getchannel('A')
    rim = al.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.4))
    w = Image.new('RGBA', (size, size), (255, 255, 255, 255)); w.putalpha(rim)
    c.alpha_composite(w); c.alpha_composite(lay)
    return dst5(c)

def notebook_images(folder):
    src = open(os.path.join(HERE, 'smsm_mem.py'), encoding='utf-8').read()
    ns = {}
    for n in ('NB_JOB', 'NB_TRAIT', 'NB_AGE', 'NB_SELF', 'JOB_BADGE', 'BDAY_BADGE'):       # 모드가 아는 조합을 그대로 읽음
        m = re.search(r'^%s = .*?(?=^\S(?<!\)))' % n, src, re.S | re.M)
        exec(m.group(0), ns)
    pairs = [(a, b) for a in ns['NB_JOB'] for b in ns['JOB_BADGE'].values()]
    pairs += [(a, b) for a in ns['NB_AGE'] for b in ns['BDAY_BADGE'].values()] + [(ns['NB_SELF'], t) for t in ns['NB_TRAIT']]
    pairs = list(dict.fromkeys(pairs))
    out = [(IMG, 0, fnv64('smsm:notebook:icon'), own('추억아이콘.png', 64)),
           (IMG, 0, fnv64('smsm:notebook:icon_large'), own('추억아이콘_큰.png', 512)),
           (IMG, 0, fnv64('smsm:notebook:tab'), own('추억아이콘_탭.png', 64))]
    P = lambda i: os.path.join(folder, i + '.png')
    for a, b in pairs:
        out.append((IMG, 0, fnv64('smsm:ic2:%s:%s' % (a, b)), badge_img(P(a), P(b), a in ns['NB_JOB'])))   # 직업 그림은 오른쪽 아래에 분야 표시가 있어서 왼쪽에
    return out

if len(sys.argv) > 2:
    res += notebook_images(sys.argv[2])

def dbpf(res):
    parts = []; ix = []; off = 96
    for t, g, i, d in res:
        raw = len(d); comp = 0
        if t == IMG:
            d = zlib.compress(d, 9); comp = 0x5A42
        ix.append(struct.pack('<IIIIIIIHH', t, g, i >> 32, i & 0xFFFFFFFF, off, len(d) | 0x80000000, raw, comp, 1))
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
