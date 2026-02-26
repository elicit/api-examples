# Elicit API — curl Examples

Minimal shell scripts showing how to call the Elicit API with `curl`.

## Prerequisites

- [curl](https://curl.se/)
- [jq](https://jqlang.github.io/jq/) for JSON formatting
- An Elicit API key ([account settings](https://elicit.com/settings))

```bash
export ELICIT_API_KEY="your-api-key"
```

## Examples

### 1. Search papers

Search for academic papers with a research question.

```bash
./1_search.sh
```

### 2. Filtered search

Narrow results by study type, publication year, and journal quartile.

```bash
./2_filtered_search.sh
```

### 3. Create a report

Generate an AI-powered research report. Reports take 5-15 minutes — the script polls until completion.

```bash
./3_create_report.sh
```

## Adapting these examples

These scripts hardcode their queries for simplicity. To use your own:

```bash
curl -s "https://elicit.com/api/v1/search" \
  -H "Authorization: Bearer ${ELICIT_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "your research question here",
    "maxResults": 5
  }' | jq .
```

See the [API documentation](https://docs.elicit.com) for all available parameters and filters.
