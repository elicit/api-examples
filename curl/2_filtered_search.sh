#!/bin/bash
# Search with filters: recent RCTs from top-quartile journals
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./2_filtered_search.sh

curl -s "https://elicit.com/api/v2/search/papers" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "efficacy of cognitive behavioral therapy for insomnia",
    "maxResults": 5,
    "filters": {
      "typeTags": ["RCT"],
      "minYear": 2020,
      "maxQuartile": 1,
      "pubmedOnly": true
    }
  }' | jq .
