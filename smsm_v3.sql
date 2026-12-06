-- smsm 12-06: 성별·가구·스크린샷 칸 추가 (지우는 것 없음)
alter table smsm_sim add column if not exists gender text;      -- 게임 성별: 'm' 남 · 'f' 여 (sex 칸은 그대로 womb=임신 가능 / testis=임신 불가)
alter table smsm_sim add column if not exists household text;   -- 게임 가구 이름(세이브 불러오기 때)
alter table smsm_album add column if not exists file text;      -- Screenshots 폴더 안 파일 이름(서버에 사진 안 올림)
alter table smsm_album add column if not exists household text; -- 스크린샷의 가구
alter table smsm_album add column if not exists memo text;
alter table smsm_album alter column photo drop not null;
alter table smsm_sim add column if not exists repro text; -- 임신 옵션: preg 임신할 수 있음 · impreg 임신시킬 수 있음 · none 둘 다 못함 (12-06 커넥터로 실행)
