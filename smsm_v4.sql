-- smsm 플레이 폴더 전환 (2026-12-06): 칸 추가만
alter table smsm_play add column if not exists folder text;      -- 게임 폴더 이름: 'The Sims 4 - ' 뒤에 붙는 이름
alter table smsm_play add column if not exists off_tags text[];  -- 이 플레이에서 끌 sscc 태그 id 목록
