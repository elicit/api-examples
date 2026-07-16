// List your reports and systematic reviews, newest first

const response = await fetch("https://elicit.com/api/v2/sessions?limit=10", {
  headers: { Authorization: `Bearer ${process.env.ELICIT_API_KEY}` },
});
if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);

const { sessions } = await response.json();
for (const session of sessions) {
  console.log(`  [${session.status}] ${session.type}: ${session.title}`);
}
