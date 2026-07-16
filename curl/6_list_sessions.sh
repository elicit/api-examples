#!/bin/bash
# List your reports and systematic reviews, newest first.
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./6_list_sessions.sh

set -e

curl -s "https://elicit.com/api/v2/sessions?limit=10" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  | jq -r '.sessions[] | "\(.status)\t\(.type)\t\(.title)"'
