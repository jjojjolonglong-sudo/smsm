# 심즈4 지킴이 (smsm)
# 1) 플럼밥 숨김: 게임 설치 폴더 Game\Bin\Default.ini 의 [PlumbBob] 투명도를 0.00 으로
# 2) 게임 설정: 게임이 꺼져 있을 때 Documents\Electronic Arts\The Sims 4\Options.ini 를
#    smsm에 저장한 값(smsm_공용\게임설정.txt)으로 되돌림 — smsm '게임 설정' 화면에 있는 칸만(그래픽·소리는 안 건드림)
# 사용: -Install (복사 + 작업 등록) / -Uninstall / (없음) = 지금 한 번
param([switch]$Install,[switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$TaskName = 'Sims4Keeper'
$Home2    = Join-Path $env:ProgramData 'Sims4Keeper'
$LogFile  = Join-Path $Home2 'log.txt'
$Keys = @('simssetagespeed','simssetagingenabled','autoageunplayed','storyprogressioneffects','lifestyleseffects','selfdiscovery','luckenabled','ailmentsenabled','acne','whimsystem','ecofootprintgameplay','autonomydisabledforactivesim','temperatureeffects','icyconditions','thundersnowstorms','modsdisabled','scriptmodsenabled','showmodliststartup')

function Log($m){
  try{
    if(-not (Test-Path $Home2)){ New-Item -ItemType Directory -Path $Home2 | Out-Null }
    if((Test-Path $LogFile) -and ((Get-Item $LogFile).Length -gt 200KB)){ Remove-Item $LogFile -Force }
    Add-Content -Path $LogFile -Value ("{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $m) -Encoding UTF8
  }catch{}
  Write-Host $m
}

# ---------- 1) 플럼밥 ----------
function Find-Ini{
  $c = @()
  foreach($k in 'HKLM:\SOFTWARE\Maxis\The Sims 4','HKLM:\SOFTWARE\WOW6432Node\Maxis\The Sims 4'){
    try{ $d = (Get-ItemProperty -Path $k -Name 'Install Dir' -ErrorAction Stop).'Install Dir'; if($d){ $c += (Join-Path $d 'Game\Bin\Default.ini') } }catch{}
  }
  $c += 'C:\Program Files\EA Games\The Sims 4\Game\Bin\Default.ini'
  $c += 'C:\Program Files (x86)\Origin Games\The Sims 4\Game\Bin\Default.ini'
  $c += 'C:\Program Files (x86)\Steam\steamapps\common\The Sims 4\Game\Bin\Default.ini'
  $c += 'C:\Program Files\Steam\steamapps\common\The Sims 4\Game\Bin\Default.ini'
  foreach($p in $c){ if(Test-Path -LiteralPath $p){ return $p } }
  return $null
}
function Fix-Plumbob{
  $ini = Find-Ini
  if(-not $ini){ return 'Default.ini 없음' }
  $bytes = [IO.File]::ReadAllBytes($ini)
  $bom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
  $enc = New-Object System.Text.UTF8Encoding($bom)
  $text = $enc.GetString($bytes)
  if($bom){ $text = $text.Substring(1) }
  $m = [regex]::Match($text, '(?ims)^\s*\[plumbbob\][^\r\n]*\r?\n(.*?)(?=^\s*\[|\z)')
  if(-not $m.Success){ return '[PlumbBob] 없음' }
  $body = $m.Groups[1].Value
  $num  = '[-+]?\d+(?:\.\d+)?'
  $pat  = '(?m)^(\s*[A-Za-z0-9_]+\s*=\s*' + $num + '\s*,\s*' + $num + '\s*,\s*' + $num + '\s*,\s*)(' + $num + ')'
  $script:changed = 0
  $newBody = [regex]::Replace($body, $pat, { param($x) if([double]::Parse($x.Groups[2].Value,[Globalization.CultureInfo]::InvariantCulture) -ne 0){ $script:changed++ }; $x.Groups[1].Value + '0.00' })
  if($script:changed -eq 0){ return '맞음' }
  $new = $text.Substring(0, $m.Groups[1].Index) + $newBody + $text.Substring($m.Groups[1].Index + $m.Groups[1].Length)
  Copy-Item -LiteralPath $ini -Destination ($ini + '.bak') -Force
  [IO.File]::WriteAllText($ini, $new, $enc)
  Log "플럼밥 $($script:changed)줄 숨김 ($ini)"
  return "고침 $($script:changed)줄"
}

# ---------- 2) 게임 설정 ----------
function Docs{
  $f = Join-Path $Home2 'docs.txt'
  if(Test-Path $f){ return (Get-Content -LiteralPath $f -Encoding UTF8 -Raw).Trim() }
  return [Environment]::GetFolderPath('MyDocuments')
}
function Game-Running{
  return [bool](Get-Process -Name 'TS4_x64','TS4_DX9_x64','TS4' -ErrorAction SilentlyContinue)
}
function Fix-Options{
  $ea  = Join-Path (Docs) 'Electronic Arts'
  $gs  = Join-Path $ea 'smsm_공용\게임설정.txt'
  $ini = Join-Path $ea 'The Sims 4\Options.ini'
  $st  = [ordered]@{ at = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss'); game = 'off'; fixed = @(); note = '' }
  try{
    if(-not (Test-Path -LiteralPath $gs)){ $st.note = 'smsm 게임 설정 없음'; return $st }
    if(-not (Test-Path -LiteralPath $ini)){ $st.note = 'Options.ini 없음'; return $st }
    if(Game-Running){ $st.game = 'on'; $st.note = '게임이 켜져 있어 기다리는 중'; return $st }
    $want = Get-Content -LiteralPath $gs -Encoding UTF8 -Raw | ConvertFrom-Json
    $text = [IO.File]::ReadAllText($ini)
    $orig = $text
    foreach($k in $Keys){
      $v = $want.$k
      if($null -eq $v){ continue }
      $v = [string]$v
      $rx = '(?im)^(\s*' + [regex]::Escape($k) + '\s*=\s*)([^\r\n]*)'
      $m = [regex]::Match($text, $rx)
      if($m.Success){
        if($m.Groups[2].Value.Trim() -ne $v){
          $text = $text.Substring(0, $m.Groups[2].Index) + $v + $text.Substring($m.Groups[2].Index + $m.Groups[2].Length)
          $st.fixed += $k
        }
      } else {
        $h = [regex]::Match($text, '(?im)^\s*\[options\][^\r\n]*\r?\n')
        $line = "$k = $v`r`n"
        if($h.Success){ $text = $text.Insert($h.Index + $h.Length, $line) } else { $text = $text + "`r`n" + $line }
        $st.fixed += $k
      }
    }
    if($text -ne $orig){
      $bak = Join-Path $ea 'smsm_공용\Options_지킴이전.txt'
      [IO.File]::WriteAllText($bak, $orig, (New-Object System.Text.UTF8Encoding($false)))
      [IO.File]::WriteAllText($ini, $text, (New-Object System.Text.UTF8Encoding($false)))
      Log ("게임 설정 되돌림: " + ($st.fixed -join ', '))
      $st.note = '되돌림'
    } else { $st.note = '맞음' }
  } catch { $st.note = '오류: ' + $_.Exception.Message }
  return $st
}

if($Uninstall){
  try{ Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction Stop; Write-Host '작업을 지웠어요.' }catch{ Write-Host '등록된 작업이 없어요.' }
  try{ Remove-Item -LiteralPath $Home2 -Recurse -Force -ErrorAction Stop }catch{}
  exit 0
}

if($Install){
  if(-not (Test-Path $Home2)){ New-Item -ItemType Directory -Path $Home2 | Out-Null }
  $dst = Join-Path $Home2 'sims4-keeper.ps1'
  Copy-Item -LiteralPath $PSCommandPath -Destination $dst -Force
  # 이 컴퓨터 사용자의 문서 폴더를 기억 (작업은 시스템 계정으로 돌아서 직접 못 찾음)
  $docs = [Environment]::GetFolderPath('MyDocuments')
  [IO.File]::WriteAllText((Join-Path $Home2 'docs.txt'), $docs, (New-Object System.Text.UTF8Encoding($true)))
  # 예전 플럼밥 숨김 작업은 지킴이로 합침
  try{ Unregister-ScheduledTask -TaskName 'Sims4PlumbobHide' -Confirm:$false -ErrorAction Stop; Write-Host '예전 플럼밥 숨김 작업을 지킴이로 합쳤어요.' }catch{}
  try{ Remove-Item -LiteralPath (Join-Path $env:ProgramData 'SimsPlumbob') -Recurse -Force -ErrorAction Stop }catch{}
  $act = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $dst + '"')
  $t1  = New-ScheduledTaskTrigger -AtStartup
  $t2  = New-ScheduledTaskTrigger -AtLogOn
  $t3  = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 1) -RepetitionDuration (New-TimeSpan -Days 3650)
  $pr  = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
  $sg  = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 1)
  Register-ScheduledTask -TaskName $TaskName -Action $act -Trigger $t1,$t2,$t3 -Principal $pr -Settings $sg -Force | Out-Null
  Write-Host "작업 '$TaskName' 등록 (PC 켤 때, 로그인할 때, 1분마다)."
  Write-Host "문서 폴더: $docs"
}

$p = 'plumbob 오류'; try{ $p = Fix-Plumbob }catch{ $p = '플럼밥 오류: ' + $_.Exception.Message }
$o = Fix-Options
$o.plumbob = $p
try{
  $sf = Join-Path (Join-Path (Docs) 'Electronic Arts') 'smsm_공용\지킴이.txt'
  if(Test-Path -LiteralPath (Split-Path $sf)){ [IO.File]::WriteAllText($sf, ($o | ConvertTo-Json -Compress), (New-Object System.Text.UTF8Encoding($false))) }
}catch{}
Write-Host ("게임 설정: " + $o.note + $(if($o.fixed.Count){ ' (' + ($o.fixed -join ', ') + ')' } else { '' }) + " · 플럼밥: " + $p)
exit 0
