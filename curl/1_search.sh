#!/bin/bash
# Search Elicit for academic papers
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./1_search.sh

curl -s "https://elicit.com/api/v2/search/papers" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What are the effects of sleep deprivation on cognitive performance?",
    "maxResults": 5
  }' | jq .
