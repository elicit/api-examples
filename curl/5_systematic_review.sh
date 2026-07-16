#!/bin/bash
# Run a systematic review: search, screen, extract, and generate a report.
# Polls until the review finishes, then prints the export URLs.
#
# Usage:
#   export ELICIT_API_KEY="your-api-key"
#   ./5_systematic_review.sh

set -e

# Create
RESPONSE=$(curl -s "https://elicit.com/api/v2/sessions/systematic-reviews" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "researchQuestion": "Do GLP-1 receptor agonists reduce major adverse cardiovascular events in adults with type 2 diabetes?",
    "searches": [
      { "query": "GLP-1 receptor agonist cardiovascular outcomes", "maxResults": 100 },
      { "query": "GLP-1 agonist MACE type 2 diabetes", "corpus": "pubmed", "maxResults": 100 }
    ],
    "abstractScreening": {
      "criteria": [
        {
          "name": "Human RCT",
          "instructions": "The study must be a randomized controlled trial in human adults."
        }
      ]
    },
    "extraction": {
      "questions": [
        {
          "name": "MACE hazard ratio",
          "instructions": "Extract the hazard ratio and 95% confidence interval for major adverse cardiovascular events."
        }
      ]
    },
    "generateReport": true
  }')

SESSION_ID=$(echo "$RESPONSE" | jq -r '.sessionId')
echo "Review created: $(echo "$RESPONSE" | jq -r '.url')"

# Poll
while sleep 60; do
  REVIEW=$(curl -s "https://elicit.com/api/v2/sessions/systematic-reviews/${SESSION_ID}" \
    -H "Authorization: Bearer ${ELICIT_API_KEY}")

  STATUS=$(echo "$REVIEW" | jq -r '.status')
  STAGE=$(echo "$REVIEW" | jq -r '.executionStage')
  echo "Status: ${STATUS} (${STAGE})"

  [ "$STATUS" = "processing" ] || break
done

# Export URLs (data.search, data.screen, etc.) are presigned, valid for 7 days
echo "$REVIEW" | jq .
