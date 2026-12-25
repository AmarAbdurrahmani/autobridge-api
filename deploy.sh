#!/usr/bin/env bash
# Creates the GitHub repository, pushes the code and deploys to Vercel.
set -euo pipefail
cd "$(dirname "$0")"

OWNER="AmarAbdurrahmani"
REPO="$OWNER/autobridge-api"
VERCEL="npx --yes vercel@latest"

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing: $1. Install it from $2 and run this again."; exit 1; }; }
need git https://git-scm.com/downloads
need node https://nodejs.org
need gh https://cli.github.com

echo "[1/3] GitHub sign-in"
gh auth status --hostname github.com >/dev/null 2>&1 || gh auth login --hostname github.com --git-protocol https --web
WHO="$(gh api user --jq .login)"
if [ "$WHO" != "$OWNER" ]; then
  echo "GitHub is signed in as $WHO, not $OWNER."
  echo "Run: gh auth login   then: gh auth switch --user $OWNER   and start this script again."
  exit 1
fi
gh auth setup-git --hostname github.com

echo "[2/3] Pushing to github.com/$REPO"
if [ ! -d .git ]; then
  git init -b main
  git add .
  git commit -m "feat: initial AutoBridge API glassmorphism web app"
fi
if gh repo view "$REPO" >/dev/null 2>&1; then
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$REPO.git"
  git push -u origin HEAD
else
  gh repo create "$REPO" --public --source=. --remote=origin --push
fi

echo "[3/3] Deploying to Vercel"
$VERCEL whoami || $VERCEL login
$VERCEL link --yes
# Creates the key secret on the first run. Later runs keep the existing one.
node -p "require('crypto').randomBytes(32).toString('hex')" | $VERCEL env add KEY_SECRET production >/dev/null 2>&1 || true
$VERCEL --prod --yes

echo
echo "Done. Code: https://github.com/$REPO"
echo "The live address is the Production URL printed above."
