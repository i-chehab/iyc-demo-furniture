#!/usr/bin/env bash
# Clone (or update) the repo, install, build and serve it locally.
# macOS / Linux / Git Bash on Windows.
#
#   bash local-setup.sh                 # clone or update, install, build, serve on :4175
#   bash local-setup.sh --check         # also run lint + typecheck before building
#   bash local-setup.sh --test          # also run the Playwright tests after building
#   bash local-setup.sh --dev           # run the dev server instead of build + serve
#   bash local-setup.sh --no-start      # stop after the build
#   bash local-setup.sh --dir ~/code/furniture --branch main --port 5000
#
# The repo is private: git must already be able to authenticate to GitHub
# (GitHub CLI login, credential manager, or an SSH key with --ssh).
set -euo pipefail

REPO_HTTPS="https://github.com/i-chehab/iyc-demo-furniture.git"
REPO_SSH="git@github.com:i-chehab/iyc-demo-furniture.git"
BRANCH="claude/inspiring-pascal-riyuq6"
DIR="iyc-demo-furniture"
PORT=4175
USE_SSH=0 CHECK=0 TEST=0 DEV=0 START=1

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dir) DIR="$2"; shift 2 ;;
    --branch) BRANCH="$2"; shift 2 ;;
    --port) PORT="$2"; shift 2 ;;
    --ssh) USE_SSH=1; shift ;;
    --check) CHECK=1; shift ;;
    --test) TEST=1; shift ;;
    --dev) DEV=1; shift ;;
    --no-start) START=0; shift ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

step() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
die() { printf '\033[31mError:\033[0m %s\n' "$*" >&2; exit 1; }

# ---- prerequisites ---------------------------------------------------------
command -v git >/dev/null || die "git is not installed."
command -v node >/dev/null || die "Node.js is not installed (need 20.9 or newer): https://nodejs.org"
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||(a===20&&b>=9)?0:1)' \
  || die "Node $(node -v) is too old; need 20.9 or newer."

if ! command -v pnpm >/dev/null; then
  step "pnpm not found; enabling it through corepack"
  if command -v corepack >/dev/null && corepack enable 2>/dev/null; then :; else
    echo "corepack unavailable or not permitted; installing pnpm with npm"
    npm install -g pnpm@10.28.0
  fi
fi
command -v pnpm >/dev/null || die "pnpm still not on PATH. Run: npm install -g pnpm@10.28.0"

# ---- clone or fetch --------------------------------------------------------
URL=$([[ $USE_SSH == 1 ]] && echo "$REPO_SSH" || echo "$REPO_HTTPS")
if [[ -d "$DIR/.git" ]]; then
  step "Updating $DIR (branch $BRANCH)"
  cd "$DIR"
  if [[ -n "$(git status --porcelain)" ]]; then
    git status --short
    die "$DIR has uncommitted changes. Commit or stash them, then run again."
  fi
  git fetch origin "$BRANCH"
  if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
    git checkout "$BRANCH"
  else
    git checkout -b "$BRANCH" --track "origin/$BRANCH"
  fi
  git merge --ff-only "origin/$BRANCH" || die "Local $BRANCH has diverged from origin; resolve it by hand."
elif [[ -e "$DIR" ]]; then
  die "$DIR exists but is not a git repository. Pick another --dir."
else
  step "Cloning $URL (branch $BRANCH) into $DIR"
  git clone --branch "$BRANCH" "$URL" "$DIR"
  cd "$DIR"
fi
echo "At commit: $(git log -1 --oneline)"

# ---- install ---------------------------------------------------------------
step "Installing dependencies (pnpm install --frozen-lockfile)"
pnpm install --frozen-lockfile

if [[ $CHECK == 1 ]]; then
  step "Lint"; pnpm lint
  step "Typecheck"; pnpm typecheck
fi

if [[ $DEV == 1 ]]; then
  step "Dev server on http://localhost:$PORT/en/  (Ctrl+C to stop)"
  exec pnpm exec next dev -p "$PORT"
fi

# ---- build -----------------------------------------------------------------
step "Building the static export (./out)"
pnpm build

if [[ $TEST == 1 ]]; then
  step "Playwright tests"
  pnpm exec playwright install chromium
  pnpm test
fi

if [[ $START == 1 ]]; then
  step "Serving ./out on http://localhost:$PORT/en/  (Ctrl+C to stop)"
  exec node scripts/serve.mjs --port "$PORT"
fi
step "Done. Serve later with: cd $DIR && pnpm start"
