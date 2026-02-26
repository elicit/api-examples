#!/bin/bash
# Install the Elicit Research skill for Claude Code
#
# Usage:
#   curl -sL https://raw.githubusercontent.com/elicit/api-examples/main/integrations/claude-code-skill/install.sh | bash
#   — or —
#   ./install.sh

set -e

SKILL_DIR="$HOME/.claude/skills/elicit-research"
SKILL_URL="https://raw.githubusercontent.com/elicit/api-examples/main/integrations/claude-code-skill/skill.md"

echo "Installing Elicit Research skill for Claude Code..."
echo ""

# Create skill directory
mkdir -p "$SKILL_DIR"

# If running from the repo, copy the local file; otherwise download it
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -f "$SCRIPT_DIR/skill.md" ]; then
  cp "$SCRIPT_DIR/skill.md" "$SKILL_DIR/skill.md"
  echo "Copied skill.md from local directory."
else
  curl -sL "$SKILL_URL" -o "$SKILL_DIR/skill.md"
  echo "Downloaded skill.md from GitHub."
fi

echo ""
echo "Installed to: $SKILL_DIR/skill.md"
echo ""

# Check if ELICIT_API_KEY is already set
if [ -n "$ELICIT_API_KEY" ]; then
  echo "ELICIT_API_KEY is already set. You're good to go!"
else
  echo "Next step: set your Elicit API key."
  echo ""
  echo "  Get a key at: https://elicit.com/settings"
  echo ""
  echo "  Then add to your shell profile (~/.zshrc or ~/.bashrc):"
  echo ""
  echo "    export ELICIT_API_KEY=\"your-api-key\""
  echo ""
fi

echo "---"
echo ""
echo "Usage examples in Claude Code:"
echo ""
echo '  "Search for papers on transformer architectures for protein folding"'
echo '  "Find recent RCTs on cognitive behavioral therapy for insomnia"'
echo '  "Create a report: What is the evidence for spaced repetition in education?"'
echo '  "What does the research say about caffeine and athletic performance?"'
echo ""
echo "Done!"
