"""List your reports and systematic reviews, newest first."""

import os
import requests

response = requests.get(
    "https://elicit.com/api/v2/sessions",
    headers={"Authorization": f"Bearer {os.environ['ELICIT_API_KEY']}"},
    params={"limit": 10},
)
response.raise_for_status()

for session in response.json()["sessions"]:
    print(f"  [{session['status']}] {session['type']}: {session['title']}")
