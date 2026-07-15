#!/bin/bash
# Create a research report and poll until complete
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./3_create_report.sh

set -e

# Create
RESPONSE=$(curl -s "https://elicit.com/api/v2/sessions/reports" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "researchQuestion": "What is the evidence for melatonin supplementation improving sleep quality in adults?",
    "maxSearchPapers": 50,
    "maxExtractPapers": 10
  }')

SESSION_ID=$(echo "$RESPONSE" | jq -r '.sessionId')
echo "Report created: $(echo "$RESPONSE" | jq -r '.url')"

# Poll (reports take 5-15 minutes)
while sleep 30; do
  REPORT=$(curl -s "https://elicit.com/api/v2/sessions/reports/${SESSION_ID}" \
    -H "Authorization: Bearer ${ELICIT_API_KEY}")

  STATUS=$(echo "$REPORT" | jq -r '.status')
  echo "Status: ${STATUS}"

  # Stops on completed, failed, or pausedForInsufficientQuota (see 6_list_sessions.sh)
  [ "$STATUS" = "processing" ] || break
done

echo "$REPORT" | jq .
