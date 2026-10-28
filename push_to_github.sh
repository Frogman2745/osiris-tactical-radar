#!/usr/bin/env bash
set -e

echo "=========================================================="
echo "🚀 OSIRIS: Automatic Git & GitHub Publisher"
echo "Author: Nicholas Marnocha (@Frogman2745)"
echo "Target Repo: https://github.com/Frogman2745/osiris-tactical-radar.git"
echo "=========================================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
  echo "📦 Initializing local Git repository (branch: main)..."
  git init -b main
else
  echo "ℹ️ Git repository already initialized."
fi

# Stage files
echo "📝 Staging all codebase files and documentation..."
git add .

# Commit
echo "💾 Creating production release commit..."
git commit -m "feat(osiris): publish tactical radar simulation, DAG orchestrator, and documentation" || echo "No new changes to commit."

# Check for remote
if git remote | grep -q "origin"; then
  echo "🔗 Remote 'origin' already set to:"
  git remote -v
else
  DEFAULT_REMOTE="https://github.com/Frogman2745/osiris-tactical-radar.git"
  echo "🔗 Setting remote origin to $DEFAULT_REMOTE..."
  git remote add origin "$DEFAULT_REMOTE"
fi

# Optional direct push if token provided
GITHUB_TOKEN_INPUT="${1:-$GITHUB_TOKEN}"

if [ -n "$GITHUB_TOKEN_INPUT" ]; then
  echo "🔑 GitHub Token detected. Pushing directly to remote repository..."
  git push -u "https://$GITHUB_TOKEN_INPUT@github.com/Frogman2745/osiris-tactical-radar.git" main
  echo "🎉 Repository published to GitHub successfully!"
else
  echo ""
  echo "✅ Local Git repository prepared and fully committed on branch 'main'!"
  echo ""
  echo "To push to your GitHub account (Frogman2745/osiris-tactical-radar):"
  echo ""
  echo "Option 1: Push with your GitHub Personal Access Token (PAT):"
  echo "   ./push_to_github.sh <YOUR_GITHUB_TOKEN>"
  echo "   -or-"
  echo "   git push https://<YOUR_GITHUB_TOKEN>@github.com/Frogman2745/osiris-tactical-radar.git main"
  echo ""
  echo "Option 2: Push via SSH:"
  echo "   git remote set-url origin git@github.com:Frogman2745/osiris-tactical-radar.git"
  echo "   git push -u origin main"
  echo ""
  echo "Option 3: Push using GitHub CLI (gh):"
  echo "   gh auth login"
  echo "   git push -u origin main"
  echo "=========================================================="
fi
