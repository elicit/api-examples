#!/bin/bash
# List your reports and systematic reviews, and resume any that were
# paused for insufficient quota.
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./6_list_sessions.sh

set -e

# List recent sessions (reports and systematic reviews, newest first)
SESSIONS=$(curl -s "https://elicit.com/api/v2/sessions?limit=10" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}")

echo "$SESSIONS" | jq -r '.sessions[] | "\(.status)\t\(.type)\t\(.title)"'

# Resume anything paused for insufficient quota
for SESSION_ID in $(echo "$SESSIONS" | jq -r '.sessions[] | select(.status == "pausedForInsufficientQuota") | .sessionId'); do
  echo "Resuming ${SESSION_ID}..."
  curl -s -X POST "https://elicit.com/api/v2/sessions/${SESSION_ID}/resume" \
    -H "Authorization: Bearer ${ELICIT_API_KEY}" | jq '{sessionId, status, executionStage}'
done
