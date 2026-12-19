# smsm 추억 모드 (심즈4 스크립트 모드)

- `smsm_mem.py` — 모드 원본(파이썬 3.7 문법). 게임은 .py를 안 읽어서, 원본을 품은 .pyc 시동 파일로 묶음.
- 묶기: `python3 mk37.py smsm_mem.py smsm_mem.pyc smsm_mem.py` → `smsm_mem.pyc` 하나를 zip(무압축)으로 `smsm_memories.ts4script`.
  넣는 곳: Mods 아래 한 단계(지금 `smsm_공용/Mods/mod/`).
- `m37.py` — 게임 파이썬(3.7 .pyc) 이름·상수 읽기(게임 코드 조사용).
- 기록: `Documents/Electronic Arts/The Sims 4/smsm_추억/<세이브 번호>.json`, 오류는 같은 폴더 `오류.txt`.

## 0.4 (2026-12-11) — 저장 방식
- 추억 파일은 **게임을 저장할 때만** 씀(`PersistenceService._save_game_gen`을 감쌈, 성공하면 `commit(slot)`).
  저장 안 하고 끄거나 옛 세이브를 다시 불러오면 그사이 추억은 버려짐. 여행(집 이동)은 게임 시각이 이어져서 남김(`reload_data`: 추억 `tick` ≤ 지금 시각인 것만).
- 저장할 때 파일을 새로 읽고 새 추억(`_PEND`)·모드가 지운 것(`_DROP`)만 얹음 → smsm(mem.js)에서 고친·지운·더한 것은 그대로.
  지운 추억은 심의 `gone`에 key → 같은 사건이 다시 와도 안 들어감. 추억마다 `id`, smsm에서 더한 건 `src:'smsm'`, 고친 건 `edited:true`.
- 다른 슬롯으로 저장(새 게임 첫 저장·다른 이름으로 저장)하면 지금 파일 + 새 추억을 그 슬롯 번호 파일로 씀.
- 새 사건: 인생 이정표 약 90개(학교·일·명성·집·특별·오컬트·동물), 기술 최고 레벨(SkillLevelChange), 승진(CareerPromoted, 학교는 A+만),
  야망 단계·평생 야망(MilestoneCompleted, 이름은 game.json에서 넣은 ASP_TR/ASP_ST), 큰돈 §50,000(SimoleonsEarned 한 번에), 첫 걸작(ItemCrafted), 가문(Dynasty*).
- 모의 시험: /tmp/mock (가짜 services 등)으로 저장·불러오기·여행·smsm 수정 합치기 확인. 게임 안 확인은 아직.

## 0.16~0.20 (2026-12-19)
- 0.16 연령 일수 = 그 연령이 된 날을 1일차로 달력으로 셈 · 정렬은 tick(1분=1500) · 나이 먹기 추억은 실제 시각 · 불러올 때 파일과 세이브 시점(`at_tick`)이 다르면 가족 구성 비교 안 함 · 처음 알아본 심에게 생성 전 추억(추정, `est`)
- 0.17 모드에 없던 게임 이정표도 게임 한국어 이름으로 추억
- 0.18 `smsm_공용/추억설정.json` v2 — sscc 「추억모드 만들기」의 `mems`(만든 추억 목록)에 든 사건만 남김. 사건 열쇠 kind:/ms:/bit:/buff:/trait:, 묶음, 문구 {기본}{상대}{상대종류}{나}, pic(other/me). 추억에 `mem`(만든 추억 id)·`ev`(사건 열쇠)·`pic`·`ospec`
- 0.19 집·병원 출생, 태어남(추정), 입양됨에 부모 이름(나이 많은 순)
- 0.20 입양된 아이도 태어남(추정)·연령 추억(추정)
- 이 판들은 원본 pyc 안의 소스 문자열을 바꿔 끼워 묶음(mk37.py와 같은 결과). 게임 안 확인은 아직.
