#!/bin/bash
# Search clinical trials from ClinicalTrials.gov
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./4_search_trials.sh

curl -s "https://elicit.com/api/v2/search/trials" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "GLP-1 receptor agonists for weight loss",
    "maxResults": 5,
    "trialFilters": {
      "phase": ["PHASE3"],
      "hasResults": true
    }
  }' | jq .
