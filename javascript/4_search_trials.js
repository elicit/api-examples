// Search clinical trials from ClinicalTrials.gov

const response = await fetch("https://elicit.com/api/v2/search/trials", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.ELICIT_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    query: "GLP-1 receptor agonists for weight loss",
    maxResults: 5,
    trialFilters: {
      phase: ["PHASE3"],
      hasResults: true,
    },
  }),
});
if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);

const { trials } = await response.json();
for (const trial of trials) {
  console.log(`  ${trial.nctId}: ${trial.title}`);
  console.log(`    ${trial.overallStatus} | ${trial.url}`);
}
