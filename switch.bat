<# : batch part
@echo off
set "SMSM_BAT=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:SMSM_BAT,[Text.Encoding]::UTF8);Invoke-Expression ('&{'+$s+'}')"
echo.
pause
exit /b
#>
# ===================================================================
#  smsm 플레이 전환  —  https://jjojjolonglong-sudo.github.io/smsm/
#  smsm 앱이 「문서 > Electronic Arts」에 적어 둔 smsm_전환계획.txt 대로
#  The Sims 4 폴더 이름을 바꿔 플레이를 갈아 끼워요.
#  이 파일이 건드리는 곳은 「문서 > Electronic Arts」 폴더 안뿐이에요.
#   - The Sims 4  <->  The Sims 4 - 플레이이름  (폴더 이름 바꾸기)
#   - smsm_공용\Mods, smsm_공용\Tray  (모든 플레이가 같이 쓰는 모드·갤러리)
#     플레이 폴더의 Mods·Tray는 공용 폴더로 이어지는 '연결 폴더'(junction)
#   - 이 플레이에서 끌 모드: 파일 이름 끝에 .smsm-off 를 붙임(게임이 안 읽음)
#   - MCCC 설정(mc_settings.cfg): 플레이마다 smsm_공용\플레이설정\에 보관·교체
#  파일을 지우는 일은 없어요(모드 캐시 localthumbcache.package 하나만 지움).
# ===================================================================
$ErrorActionPreference = 'Stop'
$U8 = New-Object Text.UTF8Encoding $false
$log = New-Object Collections.ArrayList
function L($t) { [void]$log.Add($t); Write-Host ('  · ' + $t) }
Write-Host ''
Write-Host '  smsm 플레이 전환' -ForegroundColor Cyan
Write-Host ''

# ---- Electronic Arts 폴더 찾기 ----
$ea = $null
$here = Split-Path -Parent $env:SMSM_BAT
if (Test-Path -LiteralPath (Join-Path $here 'smsm_전환계획.txt')) { $ea = $here }
if (-not $ea) {
  $c = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Electronic Arts'
  if (Test-Path -LiteralPath $c) { $ea = $c }
}
if (-not $ea) { Write-Host '  「문서 > Electronic Arts」 폴더를 못 찾았어요.' -ForegroundColor Red; return }
$planF = Join-Path $ea 'smsm_전환계획.txt'
$share = Join-Path $ea 'smsm_공용'
$ts = Join-Path $ea 'The Sims 4'
$curF = Join-Path $share '지금플레이.txt'
if (-not (Test-Path -LiteralPath $planF)) {
  Write-Host '  할 일이 없어요. smsm 앱(플레이 탭)에서 먼저 「전환」이나 「첫 준비」를 눌러 주세요.' -ForegroundColor Yellow; return
}
$plan = [IO.File]::ReadAllText($planF, [Text.Encoding]::UTF8) | ConvertFrom-Json
# 계획은 한 번만 실행 (성공·실패 모두 결과 파일로 알려 줌)
Remove-Item -LiteralPath $planF -Force

function Save-Result($ok, $msg) {
  if (-not (Test-Path -LiteralPath $share)) { [void](New-Item -ItemType Directory -Path $share) }
  $o = [ordered]@{ ok = $ok; mode = $plan.mode; made = $plan.made; msg = $msg; log = @($log); at = (Get-Date).ToString('o') }
  [IO.File]::WriteAllText((Join-Path $share '전환결과.txt'), ($o | ConvertTo-Json -Depth 4), $U8)
}
function Write-Cur($p) {
  $o = [ordered]@{ id = $p.id; folder = $p.folder; name = $p.name; at = (Get-Date).ToString('o') }
  [IO.File]::WriteAllText($curF, ($o | ConvertTo-Json), $U8)
}
function Is-Link($p) { $i = Get-Item -LiteralPath $p -Force -ErrorAction SilentlyContinue; return [bool]($i -and ($i.Attributes -band [IO.FileAttributes]::ReparsePoint)) }
function Make-Link($link, $target) {
  try { $null = & cmd /c mklink /J "$link" "$target" 2>&1 } catch { }
  if (-not (Is-Link $link)) { throw "연결 폴더를 못 만들었어요: $link" }
}
function Safe-Name($n) { if (-not $n -or $n -match '[\\/:*?"<>|]' -or $n.Trim() -ne $n -or $n -match '\.$') { throw "폴더 이름이 올바르지 않아요: $n" }; return $n }
# 플레이 폴더 안의 Mods·Tray를 공용 폴더로 잇기 (따로 있던 진짜 폴더는 이름만 바꿔 남김)
function Fix-Links($root) {
  foreach ($n in 'Mods', 'Tray') {
    $p = Join-Path $root $n; $t = Join-Path $share $n
    if (Test-Path -LiteralPath $p) {
      if (Is-Link $p) { continue }
      $k = 1; do { $bn = $n + '_smsm이전' + $(if ($k -gt 1) { $k } else { '' }); $k++ } while (Test-Path -LiteralPath (Join-Path $root $bn))
      [IO.Directory]::Move($p, (Join-Path $root $bn))
      L "이 플레이 폴더에 따로 있던 $n 폴더는 '$bn'(으)로 이름만 바꿔 두었어요 (지우지 않았어요)"
    }
    Make-Link $p $t
  }
}
# 게임 설정에서 모드 켜기
function Mods-On($root) {
  $f = Join-Path $root 'Options.ini'
  if (-not (Test-Path -LiteralPath $f)) { return }
  $t = [IO.File]::ReadAllText($f); $o = $t
  # smsm 「게임 설정」(모든 플레이 공통) 값 맞추기 — smsm_공용\게임설정.txt
  $gs = Join-Path $share '게임설정.txt'
  if (Test-Path -LiteralPath $gs) {
    try {
      $m = [IO.File]::ReadAllText($gs, $U8) | ConvertFrom-Json
      foreach ($p in $m.PSObject.Properties) {
        $k = [regex]::Escape($p.Name); $v = [string]$p.Value
        if ($t -match "(?m)^\s*$k\s*=") { $t = [regex]::Replace($t, "(?m)^(\s*$k\s*=\s*)[^\r\n]*", ('${1}' + $v.Replace('$', '$$'))) }
        else { $t = [regex]::Replace($t, '(?i)(\[options\][^\r\n]*\r?\n)', ('$1' + $p.Name + ' = ' + $v.Replace('$', '$$') + "`r`n")) }
      }
      if ($t -ne $o) { L '게임 설정(Options.ini)을 smsm 「게임 설정」 값으로 맞췄어요' }
    } catch { L ('게임 설정 맞추기를 건너뛰었어요: ' + $_.Exception.Message) }
  }
  $o2 = $t
  $t = [regex]::Replace($t, '(?m)^(\s*modsdisabled\s*=\s*)\d+', '${1}0')
  $t = [regex]::Replace($t, '(?m)^(\s*scriptmodsenabled\s*=\s*)\d+', '${1}1')
  if ($t -ne $o) { [IO.File]::WriteAllText($f, $t, $U8); if ($t -ne $o2) { L '게임 설정(Options.ini)에서 모드를 켰어요' } }
}
# 이 플레이에서 끌 모드 (.smsm-off) 맞추기
function Apply-Off($list) {
  $mods = Join-Path $share 'Mods'
  if (-not (Test-Path -LiteralPath $mods)) { return }
  $want = New-Object 'Collections.Generic.HashSet[string]' ([StringComparer]::OrdinalIgnoreCase)
  foreach ($w in @($list)) { if ($w) { [void]$want.Add(($w -replace '/', '\')) } }
  $on = 0; $off = 0; $miss = 0
  Get-ChildItem -LiteralPath $mods -Recurse -File -Force -Filter '*.smsm-off' | ForEach-Object {
    $full = $_.FullName; $base = $full.Substring(0, $full.Length - 9)
    $rel = $base.Substring($mods.Length).TrimStart('\')
    if (-not $want.Contains($rel)) {
      if (Test-Path -LiteralPath $base) { L "되돌리지 못함(같은 이름 파일이 있어요): $rel" } else { [IO.File]::Move($full, $base); $on++ }
    }
  }
  foreach ($rel in $want) {
    $p = Join-Path $mods $rel
    if (Test-Path -LiteralPath $p -PathType Leaf) { [IO.File]::Move($p, $p + '.smsm-off'); $off++ }
    elseif (-not (Test-Path -LiteralPath ($p + '.smsm-off'))) { $miss++ }
  }
  L "모드: 끈 파일 $off개 · 다시 켠 파일 $on개$(if ($miss) { " · 못 찾은 파일 $miss개" })"
}
function Find-MC { $m = Join-Path $share 'Mods'; if (-not (Test-Path -LiteralPath $m)) { return $null }; Get-ChildItem -LiteralPath $m -Recurse -File -Force -Filter 'mc_settings.cfg' | Select-Object -First 1 }

$undo = New-Object Collections.ArrayList   # 실패하면 거꾸로 되돌릴 일
try {
  $g = Get-Process -Name 'TS4_x64', 'TS4_DX9_x64', 'TS4' -ErrorAction SilentlyContinue
  if ($g) { throw '심즈4가 켜져 있어요. 게임을 완전히 끄고 다시 실행해 주세요.' }
  if (-not (Test-Path -LiteralPath $ts)) { throw "'The Sims 4' 폴더가 없어요. (지금 게임 폴더가 다른 이름으로 바뀌어 있는지 확인해 주세요)" }

  if ($plan.mode -eq 'setup') {
    # ---- 처음 한 번: Mods·Tray(와 sscc 폴더)를 공용 폴더로 옮기고 연결 ----
    Safe-Name $plan.cur.folder | Out-Null
    if (Test-Path -LiteralPath $curF) { throw '이미 첫 준비가 끝나 있어요.' }
    foreach ($n in 'Mods', 'Tray', 'sscc_격리', 'sscc_원본') {
      if ((Test-Path -LiteralPath (Join-Path $share $n)) -and (Test-Path -LiteralPath (Join-Path $ts $n)) -and -not (Is-Link (Join-Path $ts $n))) { throw "smsm_공용\$n 폴더가 이미 있어요. 이름을 바꾸거나 옮긴 뒤 다시 해 주세요." }
    }
    if (-not (Test-Path -LiteralPath $share)) { [void](New-Item -ItemType Directory -Path $share) }
    foreach ($n in 'Mods', 'Tray', 'sscc_격리', 'sscc_원본') {
      $src = Join-Path $ts $n; $dst = Join-Path $share $n
      if ((Test-Path -LiteralPath $src) -and -not (Is-Link $src)) {
        [IO.Directory]::Move($src, $dst); [void]$undo.Add(@($dst, $src)); L "$n 폴더를 smsm_공용으로 옮겼어요"
      } elseif (-not (Test-Path -LiteralPath $dst) -and ($n -eq 'Mods' -or $n -eq 'Tray')) { [void](New-Item -ItemType Directory -Path $dst); L "smsm_공용\$n 폴더를 새로 만들었어요" }
    }
    [void]$undo.Add(@('unlink', $ts))
    Fix-Links $ts
    L 'The Sims 4 안의 Mods·Tray를 공용 폴더로 이었어요'
    Write-Cur $plan.cur
    Save-Result $true "첫 준비 끝! 지금 게임 폴더는 「$($plan.cur.name)」 플레이예요."
  }
  elseif ($plan.mode -eq 'apply') {
    if (-not (Test-Path -LiteralPath $curF)) { throw '첫 준비가 아직이에요.' }
    Apply-Off $plan.off
    Save-Result $true '이 플레이에서 끌 모드를 맞췄어요.'
  }
  elseif ($plan.mode -eq 'switch') {
    if (-not (Test-Path -LiteralPath $curF)) { throw '첫 준비가 아직이에요. smsm 앱에서 「첫 준비」를 먼저 해 주세요.' }
    $cur = [IO.File]::ReadAllText($curF, [Text.Encoding]::UTF8) | ConvertFrom-Json
    if ($cur.id -ne $plan.cur.id) { throw '앱이 알고 있는 지금 플레이와 실제 폴더가 달라요. 앱을 새로고침한 뒤 다시 눌러 주세요.' }
    $cf = Safe-Name $plan.cur.folder; $tf = Safe-Name $plan.to.folder
    $curDir = Join-Path $ea ('The Sims 4 - ' + $cf); $toDir = Join-Path $ea ('The Sims 4 - ' + $tf)
    if (Test-Path -LiteralPath $curDir) { throw "'The Sims 4 - $cf' 폴더가 이미 있어서 지금 폴더의 이름을 바꿀 수 없어요." }
    $isNew = -not (Test-Path -LiteralPath $toDir)
    # MCCC 설정 보관 (지금 플레이 것)
    $mc = Find-MC
    if ($mc) { $d = Join-Path $share ('플레이설정\' + $cur.id); [void](New-Item -ItemType Directory -Force -Path $d); Copy-Item -LiteralPath $mc.FullName -Destination (Join-Path $d 'mc_settings.cfg') -Force
      $tx = Join-Path $d 'mc_settings.txt'; if (Test-Path -LiteralPath $tx) { Remove-Item -LiteralPath $tx -Force }
      L "「$($cur.name)」의 MCCC 설정을 보관했어요" }
    # 폴더 갈아 끼우기
    [IO.Directory]::Move($ts, $curDir); [void]$undo.Add(@($curDir, $ts))
    L "The Sims 4 → The Sims 4 - $cf"
    if (-not $isNew) {
      [IO.Directory]::Move($toDir, $ts); [void]$undo.Add(@($ts, $toDir))
      L "The Sims 4 - $tf → The Sims 4"
    } else {
      [void](New-Item -ItemType Directory -Path $ts); [void]$undo.Add(@('rmdir', $ts))
      $tpl = $plan.to.tpl; $src = $null
      if ($tpl) { $src = if ($tpl.id -eq $cur.id) { $curDir } else { Join-Path $ea ('The Sims 4 - ' + (Safe-Name $tpl.folder)) } }
      if ($src -and (Test-Path -LiteralPath $src)) {
        # 디폴트 플레이 복사: 연결 폴더(Mods·Tray)·스크린샷·영상·캐시·기록 파일은 빼고
        $null = & robocopy $src $ts /E /XJ /R:1 /W:1 /NFL /NDL /NJH /NJS /NP /XD Mods Tray Screenshots 'Recorded Videos' smsm_휴지통 smsm_원본 cachestr onlinethumbnailcache /XF localthumbcache.package localsimtexturecache.package avatarcache.package UserData.lock 'lastException*.txt' '*.log'
        if ($LASTEXITCODE -ge 8) { throw "디폴트 플레이를 복사하지 못했어요 (robocopy $LASTEXITCODE)" }
        L "디폴트 플레이(「$($tpl.name)」)을 복사해서 새 플레이 폴더를 만들었어요"
      } else {
        if ($tpl) { L "디폴트 플레이 폴더를 못 찾아서 빈 폴더로 만들었어요" }
        L '새 플레이용 빈 The Sims 4 폴더를 만들었어요 (게임을 처음 깐 상태 — 게임을 켜면 설정에서 모드 허용을 켜 주세요)'
      }
    }
    Fix-Links $ts
    Mods-On $ts
    $lc = Join-Path $ts 'localthumbcache.package'
    if (Test-Path -LiteralPath $lc) { Remove-Item -LiteralPath $lc -Force; L '모드 캐시(localthumbcache.package)를 지웠어요' }
    $undo.Clear()   # 여기부터는 되돌리지 않아도 안전
    Apply-Off $plan.off
    $mc = Find-MC
    # 쉬는 동안 smsm 앱에서 고친 설정은 mc_settings.txt (브라우저는 .cfg 파일을 새로 못 만들어서) — 둘 중 최신 것
    $sd = Join-Path $share ('플레이설정\' + $plan.to.id); $saved = $null
    foreach ($nm in 'mc_settings.cfg', 'mc_settings.txt') { $f = Join-Path $sd $nm; if ((Test-Path -LiteralPath $f) -and (-not $saved -or (Get-Item -LiteralPath $f).LastWriteTime -gt (Get-Item -LiteralPath $saved).LastWriteTime)) { $saved = $f } }
    if (-not $saved -and $plan.to.tpl -and $plan.to.tpl.id -ne $cur.id) {
      $sd = Join-Path $share ('플레이설정\' + $plan.to.tpl.id)
      foreach ($nm in 'mc_settings.cfg', 'mc_settings.txt') { $f = Join-Path $sd $nm; if ((Test-Path -LiteralPath $f) -and (-not $saved -or (Get-Item -LiteralPath $f).LastWriteTime -gt (Get-Item -LiteralPath $saved).LastWriteTime)) { $saved = $f } }
      if ($saved) { L "MCCC 설정은 디폴트 플레이 「$($plan.to.tpl.name)」 것으로 시작해요" }
    }
    if ($mc -and $saved) { Copy-Item -LiteralPath $saved -Destination $mc.FullName -Force; L "「$($plan.to.name)」의 MCCC 설정으로 바꿨어요" }
    elseif ($mc) { L 'MCCC 설정은 지금 것을 그대로 이어 써요 (이 플레이 것으로 처음 보관돼요)' }
    Write-Cur $plan.to
    Save-Result $true "지금 게임 폴더는 「$($plan.to.name)」 플레이예요."
  }
  else { throw "모르는 계획이에요: $($plan.mode)" }
  Write-Host ''
  Write-Host '  끝났어요! smsm 앱으로 돌아가면 결과가 보여요.' -ForegroundColor Green
}
catch {
  $err = $_.Exception.Message
  for ($i = $undo.Count - 1; $i -ge 0; $i--) {
    $u = $undo[$i]
    try {
      if ($u[0] -eq 'unlink') { foreach ($n in 'Mods', 'Tray') { $p = Join-Path $u[1] $n; if (Is-Link $p) { [IO.Directory]::Delete($p, $false) } } }
      elseif ($u[0] -eq 'rmdir') {
        # 새로 만들던 폴더: 연결 폴더만 떼고(공용 쪽은 그대로), 비었으면 지우고 아니면 이름만 바꿔 비켜 둠(지우지 않음)
        foreach ($n in 'Mods', 'Tray') { $p = Join-Path $u[1] $n; if (Is-Link $p) { [IO.Directory]::Delete($p, $false) } }
        if ((Get-ChildItem -LiteralPath $u[1] -Force | Measure-Object).Count -eq 0) { Remove-Item -LiteralPath $u[1] -Force }
        else { $bn = 'The Sims 4 - 만들다 멈춘 플레이 ' + (Get-Date -Format 'yyyyMMdd_HHmmss'); [IO.Directory]::Move($u[1], (Join-Path $ea $bn)); L "만들다 멈춘 폴더는 '$bn'(으)로 비켜 두었어요 (필요 없으면 지워도 돼요)" }
      }
      else { [IO.Directory]::Move($u[0], $u[1]) }
    } catch { L "되돌리기 실패: $($u[0]) → $($u[1]) ($($_.Exception.Message))" }
  }
  if ($undo.Count) { L '바꾸던 폴더 이름을 원래대로 되돌렸어요' }
  Write-Host ''
  Write-Host ('  멈췄어요: ' + $err) -ForegroundColor Red
  if ($err -match 'being used|사용 중|access|액세스') { Write-Host '  탐색기나 다른 프로그램에서 심즈 폴더 속 파일을 열어 두었다면 닫고 다시 해 주세요.' -ForegroundColor Yellow }
  Save-Result $false $err
}
