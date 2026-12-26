# 愛車庫：一次建立 GitHub 專案、開網站、啟動每週自動更新。可以重複執行。
param([string]$Name = 'car-care', [switch]$NoWait, [switch]$Upload)
$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$env:GH_PROMPT_DISABLED = ''
Set-Location -LiteralPath $PSScriptRoot
# 資料夾若是用系統管理員身分解壓縮的，git 會拒絕讀取；只在這次執行中信任這個資料夾
$env:GIT_CONFIG_COUNT = '1'; $env:GIT_CONFIG_KEY_0 = 'safe.directory'; $env:GIT_CONFIG_VALUE_0 = ($PSScriptRoot -replace '\\', '/')

function Say($m) { Write-Host "`n$m" -ForegroundColor Cyan }
function Stop-Setup($m) { Write-Host "`n沒有完成：$m" -ForegroundColor Red; exit 1 }
function Need($cmd, $id, $url) {
  if (Get-Command $cmd -ErrorAction SilentlyContinue) { return }
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { Stop-Setup "找不到 $cmd，請先安裝 $url 再重跑一次。" }
  Say "安裝 $cmd"
  winget install --id $id -e --source winget --accept-source-agreements --accept-package-agreements
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { Stop-Setup "$cmd 剛裝好，請關掉 PowerShell 重開，再跑一次同樣的指令。" }
}

if (-not (Test-Path 'index.html') -or -not (Test-Path 'scripts/update.mjs')) { Stop-Setup '這個資料夾不完整，請重新解壓縮。' }
Need 'git' 'Git.Git' 'https://git-scm.com'
Need 'gh' 'GitHub.cli' 'https://cli.github.com'

Say '1/5 登入 GitHub'
$st = (gh auth status --hostname github.com 2>&1 | Out-String)
if ($LASTEXITCODE -ne 0) { gh auth login --hostname github.com --git-protocol https --web --scopes 'repo,workflow'; if ($LASTEXITCODE -ne 0) { Stop-Setup 'GitHub 登入沒有完成。' } }
elseif ($st -match 'scopes' -and $st -notmatch 'workflow') { gh auth refresh --hostname github.com --scopes 'workflow'; if ($LASTEXITCODE -ne 0) { Stop-Setup '需要允許 workflow 權限，才能放上自動更新。' } }
gh auth setup-git
$user = (gh api user --jq '.login' | Out-String).Trim()
$uid = (gh api user --jq '.id' | Out-String).Trim()
if (-not $user) { Stop-Setup '讀不到 GitHub 帳號。' }
$repo = "$user/$Name"; $url = "https://github.com/$repo.git"
Write-Host "帳號 $user，專案 $repo"

Say '2/5 上傳檔案'
$empty = (gh repo view $repo --json isEmpty --jq '.isEmpty' 2>$null | Out-String).Trim()
$made = ($empty -ne ''); $exists = ($empty -eq 'false')   # 上次建到一半的空專案，就直接接著用
if ($exists) {
  $null = gh api "repos/$repo/contents/scripts/update.mjs" --silent 2>&1
  if ($LASTEXITCODE -ne 0) { Stop-Setup "你的 GitHub 已經有一個叫 $Name 的其他專案，為了不蓋掉它先停下來。請改名重跑：在指令最後加上 -Name my-car-care" }
}
if (-not (Test-Path '.git')) { git init --quiet; if ($LASTEXITCODE -ne 0) { Stop-Setup 'git 無法初始化。' } }
git symbolic-ref HEAD refs/heads/main
git config user.name $user
git config user.email "$uid+$user@users.noreply.github.com"   # 用 GitHub 的隱私信箱，不公開你的真實信箱
git remote remove origin 2>$null
git remote add origin $url
if ($exists) {
  # 已經建立過：接在線上版本後面，並保留線上自動更新過的資料
  # 只下載需要的檔案；線上的去背車圖很多，不必每次都抓回電腦
  git fetch --quiet --filter=blob:none origin main; if ($LASTEXITCODE -ne 0) { Stop-Setup '讀不到線上的專案。' }
  git reset --quiet origin/main 2>&1 | Out-Null
  git checkout --quiet origin/main -- updates.json
  git cat-file -e 'origin/main:verify.json' 2>$null
  if ($LASTEXITCODE -eq 0) { git checkout --quiet origin/main -- verify.json }
  # 線上版由 Claude 和自動更新直接維護，通常比電腦裡的新：預設把線上版拉回電腦，不會用舊檔蓋掉。真的要用電腦這份才加 -Upload
  if (-not $Upload) { git checkout --quiet origin/main -- . ':(exclude)cut'; if ($LASTEXITCODE -ne 0) { Stop-Setup '線上版抓不下來，請再跑一次。' }; Write-Host '電腦裡的檔案已經換成線上最新版。' }
  # 看車資料：線上和這包是同一批，就留線上自動補過的；這包比較新才換
  $on = (git show 'origin/main:look/seed.txt' 2>$null | Out-String).Trim()
  if ($on -and $on -eq (Get-Content -LiteralPath 'look/seed.txt' -Raw).Trim()) { git checkout --quiet origin/main -- look }
} elseif (-not $made) {
  gh repo create $repo --public --description '愛車庫' | Out-Null
  if ($LASTEXITCODE -ne 0) { Stop-Setup '無法建立專案。' }
}
git add -A -- . ':(exclude)cut'   # 去背車圖由 GitHub 產生，這裡不動它
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit --quiet -m '愛車庫'; if ($LASTEXITCODE -ne 0) { Stop-Setup '無法建立 commit。' } }
git push --quiet -u origin HEAD:main; if ($LASTEXITCODE -ne 0) { Stop-Setup '上傳失敗。' }

Say '3/5 開啟網站'
$null = gh api "repos/$repo/pages" --silent 2>&1
if ($LASTEXITCODE -ne 0) {
  $null = gh api -X POST "repos/$repo/pages" -f 'build_type=legacy' -f 'source[branch]=main' -f 'source[path]=/' --silent 2>&1
  if ($LASTEXITCODE -ne 0) { Stop-Setup "網站沒有開啟，請到 https://github.com/$repo/settings/pages 選 main 分支後再跑一次。" }
}
$site = (gh api "repos/$repo/pages" --jq '.html_url' | Out-String).Trim()

if ($exists) {
  if ($Upload) { Write-Host "`n新版已經上傳：$site" -ForegroundColor Green; Write-Host '約一到三分鐘後生效。手機上把 App 關掉重開就會換成新版，原本的紀錄都還在。' }
  else { Write-Host "`n線上已經是最新版：$site" -ForegroundColor Green }
  $ok = $false
  for ($i = 0; $i -lt 4 -and -not $ok; $i++) { if ($i) { Start-Sleep -Seconds 4 }; $null = gh workflow run update.yml -R $repo 2>&1; $ok = ($LASTEXITCODE -eq 0) }
  if ($ok) { Write-Host "`n已經開始核對車款資料、補照片與 3D，約 15 到 30 分鐘。GitHub 會自己做完，這個視窗可以關掉。進度：https://github.com/$repo/actions" }
  $cut = $false
  for ($i = 0; $i -lt 6 -and -not $cut; $i++) { if ($i) { Start-Sleep -Seconds 5 }; $null = gh workflow run cut.yml -R $repo 2>&1; $cut = ($LASTEXITCODE -eq 0) }
  if ($cut) { Write-Host '也開始替車款照片去背了。第一次有五千多張，會分批上線，約四、五個小時做完。' }
  else { Write-Host "`n資料核對還沒啟動，請到 https://github.com/$repo/actions 選「每週更新車款資料庫」，再按 Run workflow。" -ForegroundColor Yellow }
  if ((gh secret list -R $repo | Out-String) -notmatch 'GEMINI_API_KEY') { Write-Host "`n想加上 Gemini 金鑰，另外執行：gh secret set GEMINI_API_KEY -R $repo" }
  exit 0
}

Say '4/5 通病整理（可略過）'
$sec = (gh secret list -R $repo | Out-String)
if ($sec -match 'GEMINI_API_KEY') { Write-Host '已經設定過 Gemini 金鑰。' }
else {
  Write-Host '官方召回、新車款與資料核對都不需要金鑰。有免費的 Gemini 金鑰，才會另外從車訊整理通病。'
  Write-Host '金鑰在 https://aistudio.google.com/apikey 取得，只會存進你的 GitHub 專案密鑰。'
  # 畫面不顯示輸入內容；直接貼上金鑰或按 Enter 略過
  $key = [Net.NetworkCredential]::new('', (Read-Host '貼上金鑰後按 Enter（畫面不會顯示），不要就直接按 Enter' -AsSecureString)).Password.Trim()
  if ($key.Length -ge 20) { $key | gh secret set GEMINI_API_KEY -R $repo; if ($LASTEXITCODE -ne 0) { Write-Host '金鑰沒有存成功，之後重跑這個指令可以再設。' -ForegroundColor Yellow } }
  elseif ($key) { Write-Host '這看起來不是金鑰，先略過。' -ForegroundColor Yellow }
  $key = $null
}

Say '5/5 第一次更新'
$ok = $false
$old = (gh run list -R $repo --workflow update.yml --limit 1 --json databaseId --jq '.[0].databaseId' 2>$null | Out-String).Trim()
for ($i = 0; $i -lt 12 -and -not $ok; $i++) { if ($i) { Start-Sleep -Seconds 5 }; $null = gh workflow run update.yml -R $repo 2>&1; $ok = ($LASTEXITCODE -eq 0) }
if (-not $ok) { Write-Host "更新還沒啟動，請到 https://github.com/$repo/actions 按 Run workflow。" -ForegroundColor Yellow }

Write-Host "`n你的 App：$site" -ForegroundColor Green
Write-Host '用 iPhone 的 Safari 打開，按分享，再按「加入主畫面」。網站第一次上線約要一到三分鐘。'
if ($NoWait -or -not $ok) { exit 0 }

Write-Host "`n正在抓歷年召回與核對車款資料，第一次約 25 到 45 分鐘。可以直接關掉這個視窗，GitHub 會自己做完。"
$id = ''
for ($i = 0; $i -lt 12; $i++) { Start-Sleep -Seconds 5; $id = (gh run list -R $repo --workflow update.yml --limit 1 --json databaseId --jq '.[0].databaseId' 2>$null | Out-String).Trim(); if ($id -and $id -ne $old) { break } }
if (-not $id -or $id -eq $old) { Write-Host "進度請看 https://github.com/$repo/actions"; exit 0 }
gh run watch $id -R $repo --exit-status --interval 15 | Out-Null
if ($LASTEXITCODE -eq 0) { Write-Host "`n第一次更新完成，之後每週一、四早上會自動更新。" -ForegroundColor Green }
else { Write-Host "`n第一次更新沒有成功。把下面這段訊息貼給 Claude 就能修：" -ForegroundColor Yellow; gh run view $id -R $repo --log-failed | Select-Object -Last 25 }
