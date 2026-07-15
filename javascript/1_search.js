// Search Elicit for academic papers

const response = await fetch("https://elicit.com/api/v2/search/papers", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.ELICIT_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    query: "What are the effects of sleep deprivation on cognitive performance?",
    maxResults: 5,
  }),
});
if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);

const { papers } = await response.json();
for (const paper of papers) {
  console.log(`  ${paper.title} (${paper.year})`);
}
