"""Search Elicit for academic papers."""

import os
import requests

response = requests.post(
    "https://elicit.com/api/v2/search/papers",
    headers={"Authorization": f"Bearer {os.environ['ELICIT_API_KEY']}"},
    json={
        "query": "What are the effects of sleep deprivation on cognitive performance?",
        "maxResults": 5,
    },
)
response.raise_for_status()

for paper in response.json()["papers"]:
    print(f"  {paper['title']} ({paper['year']})")
