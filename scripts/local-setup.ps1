# Clone (or update) the repo, install, build and serve it locally. Windows PowerShell 5.1+ / PowerShell 7.
#
#   powershell -ExecutionPolicy Bypass -File local-setup.ps1            # clone or update, install, build, serve on :4175
#   powershell -ExecutionPolicy Bypass -File local-setup.ps1 -Check     # also lint + typecheck
#   powershell -ExecutionPolicy Bypass -File local-setup.ps1 -Test      # also run Playwright tests
#   powershell -ExecutionPolicy Bypass -File local-setup.ps1 -Dev       # dev server instead of build + serve
#   powershell -ExecutionPolicy Bypass -File local-setup.ps1 -NoStart   # stop after the build
#   ... -Dir C:\code\furniture -Branch main -Port 5000 -Ssh
#
# The repo is private: git must already be able to authenticate to GitHub
# (Git Credential Manager, GitHub CLI login, or an SSH key with -Ssh).
param(
  [string]$Dir = "iyc-demo-furniture",
  [string]$Branch = "claude/inspiring-pascal-riyuq6",
  [int]$Port = 4175,
  [switch]$Ssh, [switch]$Check, [switch]$Test, [switch]$Dev, [switch]$NoStart
)
$ErrorActionPreference = "Stop"

function Step($m) { Write-Host "`n==> $m" -ForegroundColor Cyan }
function Die($m) { Write-Host "Error: $m" -ForegroundColor Red; exit 1 }
function Run($exe, [string[]]$a) {
  & $exe @a
  if ($LASTEXITCODE -ne 0) { Die "'$exe $($a -join ' ')' failed (exit $LASTEXITCODE)." }
}
function Has($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }

# ---- prerequisites ----
if (-not (Has git)) { Die "git is not installed: https://git-scm.com" }
if (-not (Has node)) { Die "Node.js is not installed (need 20.9 or newer): https://nodejs.org" }
$v = [version]((node -v).TrimStart("v"))
if ($v -lt [version]"20.9.0") { Die "Node $v is too old; need 20.9 or newer." }

if (-not (Has pnpm)) {
  Step "pnpm not found; enabling it through corepack"
  if (Has corepack) { corepack enable 2>$null }
  if (-not (Has pnpm)) { Run npm @("install", "-g", "pnpm@10.28.0") }
}
if (-not (Has pnpm)) { Die "pnpm still not on PATH. Open a new terminal or run: npm install -g pnpm@10.28.0" }

# ---- clone or fetch ----
$url = if ($Ssh) { "git@github.com:i-chehab/iyc-demo-furniture.git" } else { "https://github.com/i-chehab/iyc-demo-furniture.git" }
if (Test-Path (Join-Path $Dir ".git")) {
  Step "Updating $Dir (branch $Branch)"
  Set-Location $Dir
  if (git status --porcelain) { git status --short; Die "$Dir has uncommitted changes. Commit or stash them, then run again." }
  Run git @("fetch", "origin", $Branch)
  git show-ref --verify --quiet "refs/heads/$Branch"
  if ($LASTEXITCODE -eq 0) { Run git @("checkout", $Branch) } else { Run git @("checkout", "-b", $Branch, "--track", "origin/$Branch") }
  git merge --ff-only "origin/$Branch"
  if ($LASTEXITCODE -ne 0) { Die "Local $Branch has diverged from origin; resolve it by hand." }
} elseif (Test-Path $Dir) {
  Die "$Dir exists but is not a git repository. Pick another -Dir."
} else {
  Step "Cloning $url (branch $Branch) into $Dir"
  Run git @("clone", "--branch", $Branch, $url, $Dir)
  Set-Location $Dir
}
Write-Host "At commit: $(git log -1 --oneline)"

# ---- install ----
Step "Installing dependencies (pnpm install --frozen-lockfile)"
Run pnpm @("install", "--frozen-lockfile")

if ($Check) {
  Step "Lint"; Run pnpm @("lint")
  Step "Typecheck"; Run pnpm @("typecheck")
}

if ($Dev) {
  Step "Dev server on http://localhost:$Port/en/  (Ctrl+C to stop)"
  Run pnpm @("exec", "next", "dev", "-p", "$Port")
  exit 0
}

# ---- build ----
Step "Building the static export (.\out)"
Run pnpm @("build")

if ($Test) {
  Step "Playwright tests"
  Run pnpm @("exec", "playwright", "install", "chromium")
  Run pnpm @("test")
}

if (-not $NoStart) {
  Step "Serving .\out on http://localhost:$Port/en/  (Ctrl+C to stop)"
  Run node @("scripts/serve.mjs", "--port", "$Port")
  exit 0
}
Step "Done. Serve later with: cd $Dir; pnpm start"
