/* smsm — WickedWhims 설정 (플레이 탭 ⑤)
   세이브마다 The Sims 4/saves/WickedWhimsMod/complex_save_data/ComplexSaveData_Slot_XXXXXXXX.cwd
   = 'CWWD' 머리 66바이트(그대로 둠) + zlib 압축 + 파이썬 pickle(판 3).
   안: settings_data{nudity·relationships·sex} = WW 설정 전부, sims_circles = WW '모임'(주민들 등: 들어 있는 심 번호·규칙).
   이 PC에서만 읽고 고침(서버에 안 올림). 저장 전 원본은 The Sims 4/smsm_원본/에 보관. 게임을 끈 뒤 저장해야 해요. */
(function(G){'use strict';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
/* ---- pickle 읽기·쓰기 (판 3, 이 파일에 나오는 것만) ---- */
class F{constructor(v){this.v=v}}   /* 파이썬 float (정수처럼 보여도 float로 다시 씀) */
function unpickle(u){const dv=new DataView(u.buffer,u.byteOffset,u.byteLength),td=new TextDecoder();let p=0;const st=[],mk=[],memo=[];
 const pop=()=>st.pop(),mark=()=>{const i=mk.pop(),a=st.splice(i);return a};
 const long=(n)=>{let v=0n;for(let i=n-1;i>=0;i--)v=(v<<8n)|BigInt(u[p+i]);if(n&&u[p+n-1]&0x80)v-=1n<<BigInt(8*n);p+=n;return(v>=-(2n**53n)&&v<=2n**53n)?Number(v):v};
 for(;;){const op=u[p++];switch(op){
  case 0x80:p++;break;                           /* PROTO */
  case 0x7d:st.push(new Map());break;            /* } EMPTY_DICT */
  case 0x5d:st.push([]);break;                   /* ] EMPTY_LIST */
  case 0x29:st.push([]);break;                   /* ) EMPTY_TUPLE → 목록으로 */
  case 0x28:mk.push(st.length);break;            /* ( MARK */
  case 0x58:{const n=dv.getUint32(p,true);p+=4;st.push(td.decode(u.subarray(p,p+n)));p+=n;break}   /* BINUNICODE */
  case 0x8c:{const n=u[p++];st.push(td.decode(u.subarray(p,p+n)));p+=n;break}                     /* SHORT_BINUNICODE */
  case 0x4b:st.push(u[p++]);break;                                   /* BININT1 */
  case 0x4d:st.push(dv.getUint16(p,true));p+=2;break;               /* BININT2 */
  case 0x4a:st.push(dv.getInt32(p,true));p+=4;break;                /* BININT */
  case 0x8a:{const n=u[p++];st.push(long(n));break}                  /* LONG1 */
  case 0x47:st.push(new F(dv.getFloat64(p,false)));p+=8;break;      /* BINFLOAT */
  case 0x4e:st.push(null);break;case 0x88:st.push(true);break;case 0x89:st.push(false);break;
  case 0x71:memo[u[p++]]=st[st.length-1];break;                      /* BINPUT */
  case 0x72:memo[dv.getUint32(p,true)]=st[st.length-1];p+=4;break;  /* LONG_BINPUT */
  case 0x94:memo.push(st[st.length-1]);break;                        /* MEMOIZE */
  case 0x68:st.push(memo[u[p++]]);break;                             /* BINGET */
  case 0x6a:st.push(memo[dv.getUint32(p,true)]);p+=4;break;          /* LONG_BINGET */
  case 0x75:{const a=mark(),d=st[st.length-1];for(let i=0;i<a.length;i+=2)d.set(a[i],a[i+1]);break}   /* SETITEMS */
  case 0x73:{const v=pop(),k=pop();st[st.length-1].set(k,v);break}   /* SETITEM */
  case 0x65:{const a=mark();st[st.length-1].push(...a);break}         /* APPENDS */
  case 0x61:{const v=pop();st[st.length-1].push(v);break}             /* APPEND */
  case 0x74:{st.push(mark());break}                                   /* TUPLE */
  case 0x85:{st.push([pop()]);break}case 0x86:{const b=pop(),a=pop();st.push([a,b]);break}case 0x87:{const c=pop(),b=pop(),a=pop();st.push([a,b,c]);break}
  case 0x2e:return st.pop();                                          /* STOP */
  default:throw new Error('WW 파일에 모르는 칸이 있어요 (0x'+op.toString(16)+')')}}}
function pickle(x){const o=[],te=new TextEncoder(),b=(...a)=>o.push(...a),u32=n=>b(n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255);
 const lng=v=>{v=BigInt(v);const a=[];if(v===0n){b(0x8a,0);return}let x=v;while(true){a.push(Number(x&255n));x>>=8n;if((x===0n&&!(a[a.length-1]&0x80))||(x===-1n&&(a[a.length-1]&0x80)))break}b(0x8a,a.length,...a)};
 const w=v=>{if(v===null||v===undefined)b(0x4e);else if(v===true)b(0x88);else if(v===false)b(0x89);
  else if(v instanceof F){const dv=new DataView(new ArrayBuffer(8));dv.setFloat64(0,v.v,false);b(0x47,...new Uint8Array(dv.buffer))}
  else if(typeof v=='bigint')lng(v);
  else if(typeof v=='number'){if(!Number.isInteger(v)){const dv=new DataView(new ArrayBuffer(8));dv.setFloat64(0,v,false);b(0x47,...new Uint8Array(dv.buffer))}
   else if(v>=0&&v<256)b(0x4b,v);else if(v>=0&&v<65536)b(0x4d,v&255,v>>8);else if(v>=-2147483648&&v<=2147483647){b(0x4a);u32(v)}else lng(v)}
  else if(typeof v=='string'){const s=te.encode(v);b(0x58);u32(s.length);for(const c of s)o.push(c)}
  else if(v instanceof Map){b(0x7d);if(v.size){b(0x28);for(const[k,x]of v){w(k);w(x)}b(0x75)}}
  else if(Array.isArray(v)){b(0x5d);if(v.length){b(0x28);v.forEach(w);b(0x65)}}
  else throw new Error('쓸 수 없는 값')};
 b(0x80,3);w(x);b(0x2e);return new Uint8Array(o)}
async function inflate(u){const s=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function deflate(u){const s=new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function readCwd(file){const u=new Uint8Array(await file.arrayBuffer());if(u[0]!==67||u[1]!==87||u[2]!==87||u[3]!==68)throw new Error('WW 세이브 자료 파일이 아니에요');
 let z=-1;for(let i=8;i<Math.min(u.length-1,512);i++)if(u[i]===0x78&&(u[i+1]===0x01||u[i+1]===0x9c||u[i+1]===0xda)){z=i;break}if(z<0)throw new Error('압축된 부분을 못 찾았어요');
 return{head:u.slice(0,z),data:unpickle(await inflate(u.subarray(z)))}}
async function buildCwd(head,data){const z=await deflate(pickle(data)),o=new Uint8Array(head.length+z.length);o.set(head);o.set(z,head.length);return o}

/* ---- 설정 이름(한국어) — WW 메뉴 이름이 아니라 설정 키를 보고 옮긴 것. 모르는 건 키를 그대로 ---- */
const GRP={nudity:'노출',relationships:'관계',sex:'성관계'};
const SUB=[ /* [묶음 키, 이름, 키 규칙] — 위에서부터 먼저 맞는 묶음 */
 ['nudity','strip','스트립 클럽',/^stripclub_/],['nudity','peep','창문 훔쳐보기',/^window_peeping|^creep_npc/],['nudity','occ','노출 사고·상호작용',/^occurrence_/],['nudity','auto','자율 노출',/^autonomy_|permitted_autonomy/],
 ['nudity','body','몸 (체모·땀·크기)',/pubic|sweating|penis_size/],['nudity','simhub','심허브',/^simhub/],['nudity','note','알림·반응',/notification|reactions|privacy/],['nudity','base','기본',/./],
 ['relationships','att','매력',/^attractiveness|^impressions/],['relationships','jeal','질투',/^jealousy/],['relationships','base','기본',/./],
 ['sex','dev','성인용 기기',/^sex_device/],['sex','preg','임신·생리·피임',/pregnan|menstrual|birth_control|condom|miscarriage|fertility/],['sex','std','성병·체액',/^cum_|crabs|std_/],
 ['sex','auto','자율 성관계',/autonomy|^join_sex|^loading_sex|^player_sex|^player_join|^active_player|^sex_autonomy|^npc_autonomy|^equal_always|^new_autonomy/],
 ['sex','anim','애니메이션',/animation|^sex_context|^climax|^animations_|height_sliders/],['sex','gender','성별 인식·역할',/gender|strapon|orientation|roles_/],
 ['sex','dialog','물어보기 창',/_dialog$|questionnaires/],['sex','base','기본',/./]];
const L={
 /* 노출 */
 exhibitionism_switch:'노출(누드) 기능',nudity_pressure_state:'노출 압박(노출 성향 쌓임)',nudity_all_sims_enthusiasts:'모든 심을 노출 애호가로',underwear_switch:'속옷 기능',teens_nudity_switch:'청소년 노출 허용',
 respect_childrens_eyes:'아이가 보면 노출 안 함',toilet_undress_flag:'화장실에서 벗기',breast_feed_undress_flag:'모유 수유 때 벗기',sleepwear_outdoors_undress_state_flag:'잠옷으로 밖에 나가면 갈아입기',dress_up_in_advance:'미리 옷 입기',
 always_dress_up_off_lot:'부지 밖에선 항상 옷 입기',interaction_undressing_respect_native:'게임 기본 상호작용 옷 벗기를 따름',dress_up_after_flashing:'플래싱 뒤 다시 입기',keep_shoes_for_workout:'운동할 때 신발 유지',
 special_outfit_auto_undress_gloves:'특수 의상: 장갑 자동 벗기',special_outfit_auto_undress_base_layer:'특수 의상: 내의 자동 벗기',special_outfit_auto_undress_shoes:'특수 의상: 신발 자동 벗기',special_outfit_auto_undress_leggings:'특수 의상: 레깅스 자동 벗기',special_outfit_auto_undress_socks:'특수 의상: 양말 자동 벗기',
 complete_undressing_type1:'완전히 벗기 방식',permitted_autonomy_signs_influence:'노출 허용 표지판 영향',auto_reset_bathing_outfits:'목욕 옷 자동 되돌리기',covered_child_bathing_outfit:'아이 목욕 옷 가리기',
 variable_penis_size_state:'성기 크기 변화',variable_penis_size_reset_in_sex:'성관계 때 크기 초기화',nudity_occurrence_player:'플레이어 심에게도 노출 사고',autonomy_respect_underwear:'자율 행동이 속옷을 존중',
 creep_npc_switch:'변태 NPC 나타나기',creep_npc_spawn_chance:'변태 NPC 나타날 확률',occurrence_swimwear_accidents:'수영복 사고',occurrence_missing_towel:'수건 없어짐',
 occurrence_interaction_sleep_naked:'벗고 자기',occurrence_interaction_naked_workout:'벗고 운동',occurrence_interaction_naked_swimwear:'벗고 수영',occurrence_interaction_naked_hotsprings:'벗고 온천',occurrence_interaction_naked_yoga:'벗고 요가',occurrence_interaction_naked_massage:'벗고 마사지',occurrence_interaction_naked_towel:'수건만 두르기',
 autonomy_no_context_undressing:'이유 없이 벗기(자율)',autonomy_nudity_club_undressing:'누드 클럽에서 벗기(자율)',autonomy_flash_club_flashing:'플래시 클럽에서 플래싱(자율)',autonomy_peeping_undressing:'훔쳐볼 때 벗기(자율)',
 stripclub_dress_up_after_dance:'춤 뒤 다시 입기',stripclub_clicky_game_switch:'클릭 미니게임',stripclub_personal_lap_dance_cheat:'랩댄스 치트',stripclub_constant_customers_count:'손님 수 고정',stripclub_dancer_profit_share_percentage:'댄서 몫 (%)',
 stripclub_dancer_earnings_modifier:'댄서 수입 배율 (%)',stripclub_bar_earnings_modifier:'바 수입 배율 (%)',stripclub_native_undressing_behavior:'게임 기본 벗기 방식',stripclub_dancer_task_auto_assign:'댄서 일 자동 배정',stripclub_focused_dancing_equipment:'춤 장비 집중',stripclub_customers_limits:'손님 수 제한',stripclub_height_sliders_switch:'키 슬라이더 반영',
 window_peeping_flag:'창문 훔쳐보기',window_peeping_npcs_flag:'NPC 훔쳐보기',window_peeping_npc_spawn_chance:'훔쳐보는 NPC 나타날 확률',window_peeping_npc_spawn_notification:'나타날 때 알림',window_peeping_create_premade_sims:'훔쳐보기 NPC 새로 만들기',
 sweating_flag:'땀 표현',pubic_hair_state:'체모',pubic_hair_growth_state:'체모 자라기',pubic_hair_static_growth:'체모 고정 길이',pubic_hair_growth_rate:'체모 자라는 속도',
 simhub_state_new:'심허브',simhub_non_naked_pictures_new:'안 벗은 사진도',simhub_earnings_modifier_new:'심허브 수입 배율 (%)',
 notification_level:'알림 정도',notifications_include_player_sims:'플레이어 심 알림',notifications_include_npc_sims:'NPC 알림',nudity_privacy:'노출 사생활(사람 있으면 안 벗기)',nudity_reactions:'노출 반응',
 /* 관계 */
 impressions_system_state:'첫인상 시스템',impressions_hints_state:'첫인상 힌트',attractiveness_system_state:'매력 시스템',attractiveness_relationship_scoring:'매력이 관계 점수에',attractiveness_lovestruck_override:'반함 덮어쓰기',attractiveness_lovestruck_strength:'반함 세기',
 attractiveness_storytelling_state:'매력 이야기(알림)',attractiveness_suggestive_looks:'추파 눈길',attractiveness_suggestive_look_chance:'추파 눈길 확률',attractiveness_social_body_attraction:'몸에 끌림',
 lewd_dreams:'야한 꿈',desire_switch:'욕구',persistent_boredom:'계속되는 지루함',extra_romance:'추가 로맨스',sex_cheating_buffs:'바람 무드렛',polygamy_flag:'일부다처·다부다처',romance_age_restrictions_flag:'로맨스 나이 제한',incest_relationships_flag:'근친 관계 막기',
 instant_relationship_preference_knowledge:'끌림 취향 바로 알기',jealousy_emotional_relations_impact:'정서적 질투 영향',jealousy_physical_relations_impact:'신체 접촉 질투 영향',jealousy_sex_relations_impact:'성관계 질투 영향',new_gender_preference_distribution:'끌림 성별 나누는 방식',
 /* 성관계 — 기본 */
 sex_switch_state:'성관계 기능',teens_sex_state:'청소년 성관계',sex_interaction_length_type:'성관계 길이 방식',sex_interaction_length:'성관계 길이',npc_sex_interaction_length:'NPC 성관계 길이',event_npc_sex_duration_value:'이벤트 NPC 성관계 길이',sex_dynamic_duration:'길이 자동 조절',
 visible_sex_motive2:'성관계 욕구 표시',progression_level:'진행 단계',sex_progression_control_switch:'진행 직접 조절',prevent_climax_early_state:'일찍 절정 막기',sex_progression_after_climax:'절정 뒤에도 진행',undressing_level:'벗는 정도',npc_undressing_level:'NPC 벗는 정도',auto_dress_up_after_sex:'끝나면 자동으로 입기',
 sex_start_multiselect:'시작할 때 여러 명 고르기',silence_phone:'휴대폰 무음',sex_mood_switch:'무드',slow_down_time_for_active_player_sex:'지금 심 성관계 때 시간 느리게',location_reservation_state:'장소 예약',
 change_sex_location_anywhere:'아무 데로나 장소 바꾸기',instant_undressing_outside_sex:'성관계 밖에서 바로 벗기',needs_decay_in_sex:'성관계 중 욕구 줄기',sex_relations_impact:'관계에 영향',sex_privacy:'성관계 사생활',reactions_to_sex:'성관계 반응',reactions_to_cum:'체액 반응',reactions_to_teen_pregnancy:'청소년 임신 반응',
 sex_initiation:'시작 방식',discreet_sex_mode:'조심스러운 성관계',sex_talk_afterwards:'끝나고 이야기',panties_collecting_switch:'속옷 모으기',vanilla_interactions_switch:'게임 기본 우후 상호작용',default_woohoo_switch:'기본 우후',transform_woohoo_to_tfb:'우후를 WW로 바꾸기',
 always_accept:'항상 수락',always_accept_watch:'보기 항상 수락',manual_npc_sex:'NPC 성관계 직접 고르기',autonomy_gender_doors_lock_switch:'성별 문 잠금',sex_context_switch:'애니메이션 분류 쓰기',sex_context_visible_types:'보일 애니메이션 분류',
 /* 애니메이션 */
 animations_categorize_authors:'만든 사람별로 묶기',animations_sorting_button_position:'정렬 버튼 위치',sex_animations_floor_to_towel:'바닥 → 수건 애니메이션',sex_animations_floor_to_blanket:'바닥 → 담요',sex_animations_floor_to_dance:'바닥 → 춤',sex_animations_floor_to_yoga:'바닥 → 요가 매트',sex_animations_window_to_wall:'창문 → 벽',
 climax_animations_state:'절정 애니메이션',climax_sex_animation_duration_single_loop:'절정은 한 번만 반복',sex_animation_length_override:'애니메이션 길이 덮어쓰기',sex_animation_length_override_amount:'덮어쓸 길이(초)',height_sliders_switch2:'키 슬라이더 반영',
 /* 성별 인식 */
 gender_flag:'성별 인식 방식',gender_recognition_female_to_both:'여성을 양쪽 역할로',gender_recognition_male_to_both:'남성을 양쪽 역할로',gender_recognition_both_to_specific_state:'양쪽 역할을 한쪽으로',strict_dominant_orientation2:'주된 지향만 따르기',gender_recognition_ignore_occult_hidden:'오컬트 숨김 무시',
 strapon_default_cas_part_identifier:'기본 스트랩온',strapon_final_gender_auto_use_state:'스트랩온 자동 사용',roles_auto_reassignment:'역할 자동 다시 정하기',respect_gender_preference2:'끌림 성별 존중',
 /* 물어보기 */
 player_ask_player_sex_dialog:'플레이어 → 플레이어 물어보기',npc_ask_player_sex_dialog:'NPC → 플레이어 물어보기',player_ask_npc_join_sex_dialog:'NPC 끼워 줄지 물어보기',autonomy_context_questionnaires_state:'자율 행동 질문',
 /* 자율 */
 autonomy_switch:'자율 성관계',sex_autonomy_notification:'자율 성관계 알림',autonomy_preset_type:'자율 프리셋',sex_autonomy_random_switch:'무작위 성관계',sex_autonomy_random_solo_switch:'무작위 혼자',join_sex_autonomy_switch:'끼어들기',loading_sex_autonomy_switch:'부지 불러올 때',
 sex_autonomy_romance_switch:'로맨스에서 이어지기',sex_autonomy_watch_switch:'구경하기',sex_autonomy_club_switch:'클럽에서',autonomy_sex_business_state:'업소에서',autonomy_peeping_invite_state:'훔쳐보다 초대',player_sex_autonomy_switch:'플레이어 심 자율',player_join_sex_autonomy_switch:'플레이어 심 끼어들기',
 active_player_autonomy_state:'지금 조종 중인 심 자율',active_player_solo_autonomy_state:'지금 심 혼자 자율',npc_autonomy_sex_pregnancy_awareness:'NPC가 임신 생각하기',equal_always_accept_relationship_scoring:'항상 수락도 관계 점수 따지기',autonomy_only_allow_floor_markers:'바닥 표시에서만',
 sex_autonomy_block_around_child:'아이 근처에선 안 함',autonomy_risk_roll_switch:'위험 굴림',sex_autonomy_relationship_awareness:'관계 생각하기',autonomy_join_sex_relationship_compliance:'끼어들기 관계 따지기',autonomy_join_sex_gender_compliance:'끼어들기 성별 따지기',
 autonomy_npc_sex_relationship_score_modifier2:'NPC 관계 점수 배율',autonomy_player_npc_sex_relationship_score_modifier2:'플레이어↔NPC 관계 점수 배율',autonomy_venues_states:'장소별 허용',autonomy_random_frequency_modifier:'무작위 빈도 배율',
 autonomy_random_solo_sex_probability:'혼자 할 확률',autonomy_loading_random_sex_probability:'부지 불러올 때 확률',autonomy_join_sex_max_distance:'끼어들기 최대 거리',autonomy_random_club_sex_probability:'클럽 확률',autonomy_random_business_sex_probability:'업소 확률',autonomy_random_custom_venue_sex_probability:'커스텀 장소 확률',
 autonomy_watch_sex_probability2:'구경 확률',autonomy_romance_sex_probability:'로맨스에서 이어질 확률',autonomy_flashing_sex_probability:'플래싱에서 이어질 확률',autonomy_peeping_sex_probability:'훔쳐보기에서 이어질 확률',
 new_autonomy_sims_sex_pairs_min_sample_pool:'짝 후보 최소 수',new_autonomy_sims_sex_pairs_sample_pool:'짝 후보 비율',new_autonomy_sex_rooms_min_sample_pool:'방 후보 최소 수',new_autonomy_sex_rooms_sample_pool:'방 후보 비율',autonomy_sex_rooms_value_drop_scale:'방 값 줄이는 정도',
 new_autonomy_sex_locations_min_sample_pool:'장소 후보 최소 수',new_autonomy_sex_locations_sample_pool:'장소 후보 비율',autonomy_minimum_actors_limit:'최소 인원',autonomy_maximum_actors_limit:'최대 인원',autonomy_sex_location_max_distance:'장소 최대 거리',autonomy_location_lot_household_relationship_score_modifier:'집주인 관계 점수 보정',
 autonomy_cooldown_random_sex_min:'무작위 쉬는 시간 최소(분)',autonomy_cooldown_random_sex_max:'무작위 쉬는 시간 최대(분)',autonomy_cooldown_club_sex_min:'클럽 쉬는 시간 최소',autonomy_cooldown_club_sex_max:'클럽 쉬는 시간 최대',autonomy_cooldown_business_sex_min:'업소 쉬는 시간 최소',autonomy_cooldown_business_sex_max:'업소 쉬는 시간 최대',
 autonomy_cooldown_custom_venue_sex_min:'커스텀 장소 쉬는 시간 최소',autonomy_cooldown_custom_venue_sex_max:'커스텀 장소 쉬는 시간 최대',
 /* 체액·성병 */
 cum_layers_visibility:'체액 표현',cum_layers_group1:'체액 묶음',cum_visibility_with_condom:'콘돔 써도 체액 보이기',cum_auto_apply_state:'체액 자동',cum_limitless_state:'체액 무제한',cum_levels_selector_state:'체액 정도 고르기',crabs_lice_state:'사면발이',crabs_lice_bedding:'침구로 옮기',std_sleeper_agents:'성병 잠복 보균자 비율',
 /* 임신 */
 pregnancy_disabled:'임신 끄기',pregnancy_menstrual_cycle:'생리 주기',pregnancy_teen_menstrual_cycle:'청소년 생리 주기',pregnancy_chance:'임신 확률 (%)',npc_pregnancy_chance:'NPC 임신 확률 (%)',menstrual_cycle_duration:'생리 주기 길이',menstrual_cycle_tamponpad_absorbance:'탐폰·패드 흡수량',
 pregnancy_fertility_mode:'임신 가능 방식',menstrual_cycle_tamponpad_toilet_use:'화장실에서 탐폰·패드 갈기',menstrual_cycle_period_effects:'생리 무드렛',menstrual_cycle_period_bleeding:'생리 출혈',menstrual_cycle_remove_pad_on_undress:'벗을 때 패드 빼기',menstrual_cycle_npc_pregnancy:'NPC도 생리 주기',menstrual_cycle_birth_control_effect:'피임약이 주기에 영향',
 birth_control_mode:'피임 방식',npc_birth_control_mode:'NPC 피임 방식',birth_control_condom_auto_use:'콘돔 자동',birth_control_pills_auto_use:'피임약 자동',condom_auto_remove_in_sex:'콘돔 자동 빼기',pregnancy_duration:'임신 기간(일)',pregnancy_source_anal_state:'항문으로도 임신',
 pregnancy_npc_exclusive:'NPC끼리만 임신 막기',pregnancy_simple_elder:'노년 간단 임신',sex_pregnancy_notification:'임신 알림',native_pregnancy_override:'게임 기본 임신 덮어쓰기',miscarriage_switch:'유산',miscarriage_add_offspring:'유산된 아기 기록',
 /* 기기 */
 sex_device_support:'성인용 기기 연결',sex_device_lovense_local_ip:'Lovense IP',sex_device_custom_local_ip:'기기 IP',sex_device_custom_local_port:'기기 포트',sex_device_lovense_overall_strength:'세기 (%)',sex_device_lovense_overall_speed:'속도 (%)'};
/* 0/1이어도 켬/끔이 아니라 숫자·고르기인 칸 */
const NUM=/(_level$|length|duration|chance|percentage|modifier|count|limit|cooldown|pool|probability|distance|amount|scale|strength|speed|port|rate$|_type$|^gender_flag$|_mode$|absorbance|agents|frequency)/;
const BOOLK=new Set(['pregnancy_fertility_mode','miscarriage_add_offspring']);   /* 이름은 숫자 같지만 켬/끔 */
/* 아는 선택지 */
const OPT={notification_level:[[0,'끔'],[1,'중요한 것'],[2,'모두']],sex_interaction_length_type:[[0,'정한 시간'],[1,'무작위'],[2,'끝없이']],
 undressing_level:[[0,'안 벗음'],[1,'자동'],[2,'항상 다 벗음']],npc_undressing_level:[[0,'안 벗음'],[1,'자동'],[2,'항상 다 벗음']],autonomy_preset_type:[[-1,'직접 정함'],[0,'적게'],[1,'보통'],[2,'많이']]};
const RULE={AlwaysAcceptSexInsideCircleRule:'모임 안에서는 성관계 항상 수락',DisallowNudityOutsideCircleRule:'모임 밖에서는 노출 안 함',DisallowJealousySexInsideCircleRule:'모임 안 성관계엔 질투 안 함',
 DisallowSexReactionOutsideCircleRule:'모임 밖 심은 성관계에 반응 안 함',DisallowSexAutonomyJoiningOutsideCircleRule:'모임 밖 심은 끼어들지 않음',DisallowSexContraceptionInsideCircleRule:'모임 안에서는 피임 안 함',DisallowSexAutonomyOutsideCircleRule:'모임 밖 심과는 자율 성관계 안 함'};
const kindOf=(k,v)=>v instanceof F?'f':v instanceof Map?'map':typeof v=='string'?'s':v===null?'nil':typeof v=='boolean'?'b':(OPT[k]?'opt':(BOOLK.has(k)||((v===0||v===1)&&!NUM.test(k)))?'b':'n');

/* ---- 상태 ---- */
const W={busy:0,err:'',slots:[],slot:null,f:null,data:null,head:null,t:0,ch:new Map(),q:'',fold:new Set(JSON.parse(localStorage.getItem('smsm:wwfold')||'[]')),msg:''};
async function dirOf(){const{h,miss}=await playRoot();if(!h)throw new Error(miss||'게임 폴더를 못 찾았어요');
 if(await h.queryPermission({mode:'readwrite'})!=='granted'){W.need=h;throw new Error('PERM')}
 const sv=await h.getDirectoryHandle('saves');let cd;try{cd=await(await sv.getDirectoryHandle('WickedWhimsMod')).getDirectoryHandle('complex_save_data')}catch(e){throw new Error('WickedWhims 세이브 자료 폴더가 없어요 (WW를 켠 채로 한 번 저장하면 생겨요)')}
 return{root:h,sv,cd}}
async function load(force){if(W.busy)return;W.busy=1;W.err='';W.need=null;paint();
 try{const{sv,cd}=await dirOf(),L=[];for await(const[n,f]of cd.entries())if(f.kind=='file'&&/^ComplexSaveData_Slot_[0-9A-F]+\.cwd$/i.test(n)){const x=await f.getFile(),id=n.match(/Slot_([0-9A-F]+)/i)[1];
   let sm=0;try{sm=(await(await sv.getFileHandle('Slot_'+id.toLowerCase().padStart(8,'0')+'.save')).getFile()).lastModified}catch(e){}
   L.push({n,h:f,id,t:x.lastModified,sz:x.size,sm,tmp:/^F{8}$/i.test(id)})}
  L.sort((a,b)=>a.tmp-b.tmp||Math.max(b.t,b.sm)-Math.max(a.t,a.sm));W.slots=L;
  if(!W.slot||!L.some(s=>s.n==W.slot))W.slot=(L.find(s=>!s.tmp&&s.sz>800)||L[0]||{}).n||null;
  if(W.slot)await open(force)}
 catch(e){W.err=e.message}W.busy=0;paint();if(window.pbRefresh)try{pbRefresh()}catch(e){}}
async function open(force){const s=W.slots.find(x=>x.n==W.slot);if(!s)return;const f=await s.h.getFile();if(!force&&W.f&&W.f.name==f.name&&W.t==f.lastModified&&W.data)return;
 const r=await readCwd(f);W.head=r.head;W.data=r.data;W.t=f.lastModified;W.f=f;W.ch=new Map()}
const SD=()=>W.data&&W.data.get('settings_data'),cur=(g,k)=>W.ch.has(g+'.'+k)?W.ch.get(g+'.'+k):SD().get(g).get(k);
function setv(g,k,v){const o=SD().get(g).get(k),key=g+'.'+k;let n=v;if(o instanceof F)n=new F(+v);
 const same=(o instanceof F?o.v:o)===(n instanceof F?n.v:n);if(same)W.ch.delete(key);else W.ch.set(key,n);paintBar()}
/* ---- 모임(sims_circles) ---- */
const circles=()=>(W.data&&W.data.get('sims_circles'))||[];
const cmem=(c,i)=>W.ch.has('circle.'+i)?W.ch.get('circle.'+i):(c.get('sims_ids')||[]).map(String);
function cset(i,ids){const c=circles()[i],o=(c.get('sims_ids')||[]).map(String);const a=[...new Set(ids)];
 if(a.length==o.length&&a.every(x=>o.includes(x)))W.ch.delete('circle.'+i);else W.ch.set('circle.'+i,a);paint()}
async function save(){const s=W.slots.find(x=>x.n==W.slot);if(!s||!W.ch.size)return;
 if(!confirm(`WickedWhims 설정 ${W.ch.size}가지를 「${W.slot}」에 저장할까요?\n· 게임을 끈 상태여야 해요 (켜져 있으면 게임이 덮어써요)\n· 원래 파일은 The Sims 4/smsm_원본/에 보관해요`))return;
 try{const{root}=await dirOf(),f=await s.h.getFile();if(f.lastModified!==W.t)throw new Error('그사이 게임이 이 파일을 바꿨어요. 다시 읽은 뒤 고쳐 주세요.');
  const back=await root.getDirectoryHandle('smsm_원본',{create:true}),d=new Date(),ts=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}${String(d.getSeconds()).padStart(2,'0')}`;
  const bw=await(await back.getFileHandle(`WW_${s.n.replace(/\.cwd$/,'')}_${ts}.cwd`,{create:true})).createWritable();await bw.write(await f.arrayBuffer());await bw.close();
  const sd=SD();for(const[key,v]of W.ch){if(key.startsWith('circle.')){const c=circles()[+key.slice(7)],o=c.get('sims_ids')||[];
     c.set('sims_ids',v.map(x=>{const old=o.find(y=>String(y)==x);if(old!==undefined)return old;const b=BigInt(x);return b<=2n**53n?Number(b):b}))}
   else{const i=key.indexOf('.'),g=key.slice(0,i),k=key.slice(i+1);sd.get(g).set(k,v)}}
  const out=await buildCwd(W.head,W.data),chk=await readCwd(new Blob([out]));if(!chk.data.get('settings_data'))throw new Error('다시 읽어 보니 이상해요 — 저장 안 함');
  const w=await s.h.createWritable();await w.write(out);await w.close();W.msg=`저장했어요 · ${W.ch.size}가지 · 원본은 smsm_원본/에`;W.ch=new Map();W.data=null;await load(1)}
 catch(e){alert('저장 못 했어요: '+e.message)}}
/* ---- 화면 ---- */
function host(){return document.getElementById('wwc')}
function paintBar(){if(window.pbRefresh)try{pbRefresh()}catch(e){}const b=document.getElementById('wwbar');if(b)b.innerHTML=barH();document.querySelectorAll('#wwc [data-wk]').forEach(el=>el.closest('.mcf')&&el.closest('.mcf').classList.toggle('chg',W.ch.has(el.dataset.wk)))}
function barH(){const sl=W.slots;return`<select id=wwslot title="WW 자료는 세이브 슬롯마다 따로예요">${sl.map(s=>`<option value="${E(s.n)}" ${s.n==W.slot?'selected':''}>${s.tmp?'임시 슬롯(지금 플레이 중)':'슬롯 '+parseInt(s.id,16)} · ${new Date(Math.max(s.t,s.sm)).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}${s.sz<800?' · 설정 없음':''}</option>`).join('')}</select>
 <input id=wwq placeholder="찾기 (이름·키)" value="${E(W.q)}"><button data-ww=fold>${W.fold.size?'모두 펴기':'모두 접기'}</button><button data-ww=reload title="파일 다시 읽기">↻</button><span style="flex:1"></span>
 ${W.msg?`<span class=mut style="font-size:12px">${E(W.msg)}</span>`:''}${W.ch.size?`<b class=warn>바꾼 것 ${W.ch.size}</b><button data-ww=undo>모두 취소</button><button class=pri data-ww=save>저장</button>`:''}`}
function fieldH(g,k){const v=cur(g,k),o=SD().get(g).get(k),kd=kindOf(k,o),key=g+'.'+k,lab=L[k]||k.replace(/_/g,' ');let c='';
 if(kd=='b')c=`<label class=tg2><input type=checkbox data-wk="${key}" ${v?'checked':''}><i></i></label>`;
 else if(kd=='opt')c=`<select data-wk="${key}">${OPT[k].map(([a,b])=>`<option value=${a} ${a==v?'selected':''}>${b}</option>`).join('')}${OPT[k].some(x=>x[0]==v)?'':`<option value=${v} selected>${v}</option>`}</select>`;
 else if(kd=='n'||kd=='f')c=`<input type=number class=mcn data-wk="${key}" value="${kd=='f'?(v instanceof F?v.v:v):v}" step="${kd=='f'?'0.01':'1'}">`;
 else if(kd=='s')c=`<input class=mct data-wk="${key}" value="${E(v)}">`;
 else if(kd=='map'){const m=v;c=`<div class=mcc>${[...m.entries()].map(([a,b])=>`<button data-wm="${key}" data-mk="${E(String(a))}" class="${b?'on':''}">${E(k=='autonomy_venues_states'?'장소 '+a:String(a).toLowerCase().replace(/_/g,' '))}</button>`).join('')}</div>`}
 else c=`<span class=mut>${E(v===null?'없음':String(v))}</span>`;
 const bool=kd=='b';return`<div class="mcf${bool?' bool':''}${W.ch.has(key)?' chg':''}"><div class=mch>${bool?c:''}<b>${E(lab)}</b><code>${E(k)}</code></div>${bool||kd=='map'?'':`<div class=mcb>${c}</div>`}${kd=='map'?`<div class=mcb>${c}</div>`:''}</div>`}
function circleH(){const cs=circles(),ss=D.sim.filter(s=>s.play==S.play&&s.s4_id),byS4=new Map(ss.map(s=>[String(s.s4_id),s]));
 if(!cs.length)return`<div class=mcbox><div class=mcbh><b>모임</b><span class=mut>이 세이브엔 WW 모임이 없어요 (게임 WW 메뉴 › 모임에서 만들 수 있어요)</span></div></div>`;
 return cs.map((c,i)=>{const mem=cmem(c,i),inn=ss.filter(s=>mem.includes(String(s.s4_id))),out=mem.filter(x=>!byS4.has(x)).length,ch=W.ch.has('circle.'+i);
  return`<div class="mcbox${ch?' chgb':''}"><div class=mcbh><b>모임 · ${E(c.get('name')||'(이름 없음)')}</b><span class=mut>${mem.length}명${out?` (앱에 없는 심 ${out}명 포함)`:''}</span><span style="flex:1"></span><button data-ww=cin data-i=${i}>이 플레이 심 모두 넣기</button><button data-ww=cout data-i=${i}>이 플레이 심 모두 빼기</button></div>
  <div class=mcd>${(c.get('rules_identifiers')||[]).map(r=>E(RULE[r]||r)).join(' · ')||'규칙 없음'}</div>
  <div class=wwsims>${ss.map(s=>{const on=mem.includes(String(s.s4_id));return`<button data-ww=ctog data-i=${i} data-s="${E(String(s.s4_id))}" class="${on?'on':''}">${on?'✓ ':''}${E(nm(s))}</button>`}).join('')||'<span class=mut>이 플레이에 게임과 이어진 심이 없어요 (심 탭 「가져오기」)</span>'}</div></div>`}).join('')}
function paint(){const h=host();if(!h)return;
 if(W.need)return h.innerHTML=`<div class=mcempty>게임 폴더 쓰기 허용이 필요해요<br><button class=pri data-ww=perm style="margin-top:10px">게임 폴더 허용</button></div>`;
 if(W.err)return h.innerHTML=`<div class=mcempty>${E(W.err)}<br><button data-ww=reload style="margin-top:10px">다시 읽기</button></div>`;
 if(!W.data)return h.innerHTML=`<div class=mcempty>${W.busy?'WickedWhims 설정을 읽는 중…':'읽을 WW 자료가 없어요'}</div>`;
 const sd=SD(),q=W.q.trim().toLowerCase(),hit=k=>!q||k.includes(q)||(L[k]||'').toLowerCase().includes(q);
 let body=`<div class=mcnote style="margin:0 0 12px">이름은 설정 키를 보고 옮긴 거예요(WW 메뉴 이름과 조금 다를 수 있어요) · <b>게임을 끈 뒤 저장</b>하세요 · WW 설정은 세이브 슬롯마다 따로예요</div>`+circleH();
 for(const[g,gm]of sd){if(!(gm instanceof Map)||!gm.size)continue;const subs=SUB.filter(x=>x[0]==g),bucket=new Map(subs.map(x=>[x[1],[]]));
  for(const k of gm.keys()){if(!hit(k))continue;const s=subs.find(x=>x[3].test(k));bucket.get(s[1]).push(k)}
  const n=[...bucket.values()].reduce((a,b)=>a+b.length,0);if(!n)continue;const fk=g,fo=W.fold.has(fk)&&!q;
  body+=`<div class=mcgh data-ww=fg data-g="${fk}"><span class=fa>${fo?'▸':'▾'}</span><span class=hl>${GRP[g]||g}</span><span class=mut style="font-size:12px;font-weight:400">${n}</span></div>`;
  if(fo)continue;for(const s of [...subs.filter(x=>x[1]=='base'),...subs.filter(x=>x[1]!='base')]){const ks=bucket.get(s[1]);if(!ks.length)continue;body+=`<div class=wwsub>${s[2]}</div>`+ks.map(k=>fieldH(g,k)).join('')}}
 const st=h.querySelector('.mcp');const y=st?st.scrollTop:0;h.innerHTML=`<div class=mctool id=wwbar>${barH()}</div><div class=mcp>${body}</div>`;}
G.WWUI={mount(){if(!W.data&&!W.busy&&!W.err)load();else paint()},load,st:()=>({ok:!!W.data,n:W.ch.size,slot:W.slot,err:W.err,circ:circles().map(c=>({name:c.get('name'),n:(c.get('sims_ids')||[]).length}))}),_:{unpickle,pickle,readCwd,buildCwd,F,W}};
document.addEventListener('click',async e=>{const t=e.target.closest('[data-ww],[data-wm]');if(!t||!host()||!host().contains(t))return;
 if(t.dataset.wm){const key=t.dataset.wm,i=key.indexOf('.'),g=key.slice(0,i),k=key.slice(i+1),m=new Map(cur(g,k)),mk=[...m.keys()].find(a=>String(a)==t.dataset.mk);m.set(mk,m.get(mk)?0:1);
  const o=SD().get(g).get(k);const same=[...o].every(([a,b])=>m.get(a)===b);same?W.ch.delete(key):W.ch.set(key,m);t.classList.toggle('on',!!m.get(mk));return paintBar()}
 const a=t.dataset.ww,i=+t.dataset.i;
 if(a=='reload'){W.data=null;W.msg='';return load(1)}if(a=='perm'){try{await W.need.requestPermission({mode:'readwrite'})}catch(x){}return load(1)}
 if(a=='save')return save();if(a=='undo'){W.ch=new Map();return paint()}
 if(a=='fold'){if(W.fold.size)W.fold.clear();else Object.keys(GRP).forEach(g=>W.fold.add(g));localStorage.setItem('smsm:wwfold',JSON.stringify([...W.fold]));return paint()}
 if(a=='fg'){const g=t.dataset.g;W.fold.has(g)?W.fold.delete(g):W.fold.add(g);localStorage.setItem('smsm:wwfold',JSON.stringify([...W.fold]));return paint()}
 const ss=D.sim.filter(s=>s.play==S.play&&s.s4_id).map(s=>String(s.s4_id)),c=circles()[i];if(!c)return;const mem=cmem(c,i);
 if(a=='cin')return cset(i,[...mem,...ss]);if(a=='cout')return cset(i,mem.filter(x=>!ss.includes(x)));
 if(a=='ctog'){const s=t.dataset.s;return cset(i,mem.includes(s)?mem.filter(x=>x!=s):[...mem,s])}});
document.addEventListener('change',e=>{const t=e.target;if(!host()||!host().contains(t))return;
 if(t.id=='wwslot'){if(W.ch.size&&!confirm('저장 안 한 변경이 있어요. 버리고 다른 슬롯을 볼까요?')){t.value=W.slot;return}W.slot=t.value;W.data=null;W.ch=new Map();return load(1)}
 const key=t.dataset.wk;if(!key)return;const i=key.indexOf('.'),g=key.slice(0,i),k=key.slice(i+1);
 const v=t.type=='checkbox'?(t.checked?1:0):t.tagName=='SELECT'?+t.value:t.type=='number'?(t.value===''?0:+t.value):t.value;setv(g,k,v)});
document.addEventListener('input',e=>{if(e.target.id!='wwq')return;W.q=e.target.value;clearTimeout(W.qt);W.qt=setTimeout(()=>{const p=e.target.selectionStart;paint();const q=document.getElementById('wwq');if(q){q.focus();q.setSelectionRange(p,p)}},250)});
})(window);
