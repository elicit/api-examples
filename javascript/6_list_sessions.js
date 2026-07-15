// List reports and systematic reviews, and resume any paused for quota

const apiKey = process.env.ELICIT_API_KEY;
const headers = { Authorization: `Bearer ${apiKey}` };

// List recent sessions (reports and systematic reviews, newest first)
const response = await fetch("https://elicit.com/api/v2/sessions?limit=10", { headers });
if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);

const { sessions } = await response.json();
for (const session of sessions) {
  console.log(`  [${session.status}] ${session.type}: ${session.title}`);
}

// Resume anything paused for insufficient quota
for (const session of sessions) {
  if (session.status !== "pausedForInsufficientQuota") continue;
  console.log(`Resuming ${session.sessionId}...`);
  const resumed = await fetch(`https://elicit.com/api/v2/sessions/${session.sessionId}/resume`, {
    method: "POST",
    headers,
  });
  if (!resumed.ok) throw new Error(`${resumed.status}: ${await resumed.text()}`);
  console.log(`  Now ${(await resumed.json()).status}`);
}
