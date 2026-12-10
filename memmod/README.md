# smsm 추억 모드 (심즈4 스크립트 모드)

- `smsm_mem.py` — 모드 원본(파이썬 3.7 문법). 게임은 .py를 안 읽어서, 원본을 품은 .pyc 시동 파일로 묶음.
- 묶기: `python3 mk37.py smsm_mem.py smsm_mem.pyc smsm_mem.py` → `smsm_mem.pyc` 하나를 zip(무압축)으로 `smsm_memories.ts4script`.
  넣는 곳: Mods 아래 한 단계(지금 `smsm_공용/Mods/mod/`).
- `m37.py` — 게임 파이썬(3.7 .pyc) 이름·상수 읽기(게임 코드 조사용).
- 기록: `Documents/Electronic Arts/The Sims 4/smsm_추억/<세이브 번호>.json`, 오류는 같은 폴더 `오류.txt`.
