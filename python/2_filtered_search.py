"""Search with filters: recent RCTs from top-quartile journals."""

import os
import requests

response = requests.post(
    "https://elicit.com/api/v2/search/papers",
    headers={"Authorization": f"Bearer {os.environ['ELICIT_API_KEY']}"},
    json={
        "query": "efficacy of cognitive behavioral therapy for insomnia",
        "maxResults": 5,
        "filters": {
            "typeTags": ["RCT"],
            "minYear": 2020,
            "maxQuartile": 1,
            "pubmedOnly": True,
        },
    },
)
response.raise_for_status()

for paper in response.json()["papers"]:
    print(f"  {paper['title']} ({paper['year']})")
