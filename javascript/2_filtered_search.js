// Search with filters: recent RCTs from top-quartile journals

const response = await fetch("https://elicit.com/api/v2/search/papers", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.ELICIT_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    query: "efficacy of cognitive behavioral therapy for insomnia",
    maxResults: 5,
    filters: {
      typeTags: ["RCT"],
      minYear: 2020,
      maxQuartile: 1,
      pubmedOnly: true,
    },
  }),
});
if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);

const { papers } = await response.json();
for (const paper of papers) {
  console.log(`  ${paper.title} (${paper.year})`);
}
