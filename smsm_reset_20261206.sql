-- smsm 12-06: 플레이 2개(이름 없음 · '심즈4 세이브 연동 테스트')와 딸린 자료를 모두 지움 — 사용자 요청("둘 다 삭제하고 새로 연동")
-- 지워지는 것: 플레이 2 · 심 35 · 관계 8 · 스크린샷 태그 1 · 수명 설정 2 (증명사진 0). 사진 파일·게임 파일은 그대로.
begin;
delete from smsm_relation where sim1 in (select id from smsm_sim) or sim2 in (select id from smsm_sim);
delete from smsm_profile where sim in (select id from smsm_sim);
delete from smsm_album;
delete from smsm_sim;
delete from smsm_lifetime;
delete from smsm_play;
commit;
