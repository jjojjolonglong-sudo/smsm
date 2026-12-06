-- smsm 테스트 플레이 지우기 (2026-12-06 사용자 요청: "지금 플레이 데이터는 전부 필요 없는 테스트 플레이")
-- 지우는 것: 플레이 2개(5대플레이·테스트)와 딸린 심 18·관계 2·수명 설정 2 (증명사진·스크린샷 태그는 0건)
-- PC 폴더(Mods·Tray·세이브)는 건드리지 않아요
delete from smsm_relation;
delete from smsm_profile;
delete from smsm_album;
delete from smsm_sim;
delete from smsm_lifetime;
delete from smsm_play;
select (select count(1) from smsm_play) plays,(select count(1) from smsm_sim) sims;
