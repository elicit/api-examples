"""List reports and systematic reviews, and resume any paused for quota."""

import os
import requests

api_key = os.environ["ELICIT_API_KEY"]
headers = {"Authorization": f"Bearer {api_key}"}

# List recent sessions (reports and systematic reviews, newest first)
response = requests.get(
    "https://elicit.com/api/v2/sessions",
    headers=headers,
    params={"limit": 10},
)
response.raise_for_status()
sessions = response.json()["sessions"]

for session in sessions:
    print(f"  [{session['status']}] {session['type']}: {session['title']}")

# Resume anything paused for insufficient quota
for session in sessions:
    if session["status"] == "pausedForInsufficientQuota":
        print(f"Resuming {session['sessionId']}...")
        resumed = requests.post(
            f"https://elicit.com/api/v2/sessions/{session['sessionId']}/resume",
            headers=headers,
        )
        resumed.raise_for_status()
        print(f"  Now {resumed.json()['status']}")
