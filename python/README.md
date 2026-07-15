# Elicit API — Python Examples

Minimal scripts showing how to call the Elicit API from Python.

## Prerequisites

- Python 3.7+
- [`requests`](https://pypi.org/project/requests/) library
- An Elicit API key ([account settings](https://elicit.com/settings))

```bash
pip install requests
export ELICIT_API_KEY="your-api-key"
```

## Examples

### 1. Search papers

Search for academic papers with a research question.

```bash
python 1_search.py
```

### 2. Filtered search

Narrow results by study type, publication year, and journal quartile.

```bash
python 2_filtered_search.py
```

### 3. Create a report

Generate an AI-powered research report. Reports take 5-15 minutes — the script polls until completion.

```bash
python 3_create_report.py
```

### 4. Search clinical trials

Search ClinicalTrials.gov with filters for phase, recruitment status, and posted results.

```bash
python 4_search_trials.py
```

### 5. Run a systematic review

Screen papers against your criteria and extract data into columns, with exports for each stage.

```bash
python 5_systematic_review.py
```

### 6. List and resume sessions

List your reports and reviews, and resume any that paused when the account ran out of quota.

```bash
python 6_list_sessions.py
```

## Notes

- These examples use the `requests` library for readability. For a zero-dependency alternative, see the [CLI tool](../integrations/cli/), which uses only `urllib` from the standard library.
- Error handling is intentionally minimal to keep the examples readable.

See the [API documentation](https://docs.elicit.com) for all available parameters and filters.
