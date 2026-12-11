"""smsm_memories.package 만들기 — 심 메뉴 '추억 보기' 상호작용 튜닝 + 글(STBL)"""
import struct, sys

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

def dbpf(res):
    data = b''; idx = b''; off = 96
    for t, g, i, d in res:
        idx += struct.pack('<IIIIIIIHH', t, g, i >> 32, i & 0xFFFFFFFF, off + len(data), len(d) | 0x80000000, len(d), 0, 1)
        data += d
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
