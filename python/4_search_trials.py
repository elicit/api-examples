"""Search clinical trials from ClinicalTrials.gov."""

import os
import requests

response = requests.post(
    "https://elicit.com/api/v2/search/trials",
    headers={"Authorization": f"Bearer {os.environ['ELICIT_API_KEY']}"},
    json={
        "query": "GLP-1 receptor agonists for weight loss",
        "maxResults": 5,
        "trialFilters": {
            "phase": ["PHASE3"],
            "hasResults": True,
        },
    },
)
response.raise_for_status()

for trial in response.json()["trials"]:
    print(f"  {trial['nctId']}: {trial['title']}")
    print(f"    {trial['overallStatus']} | {trial['url']}")
