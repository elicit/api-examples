// Slack bot that searches 138M+ academic papers and creates research reports
// using the Elicit API. Exposes two slash commands:
//   /elicit search <query>   — find relevant papers
//   /elicit report <question> — generate a full research report

import "dotenv/config";
import bolt from "@slack/bolt";
const { App } = bolt;

const ELICIT_BASE = "https://elicit.com/api/v2";
const ELICIT_API_KEY = process.env.ELICIT_API_KEY;
const MAX_PAPERS = 5;
const REPORT_POLL_INTERVAL_MS = 30_000;
const REPORT_TIMEOUT_MS = 20 * 60_000;

// ---------------------------------------------------------------------------
// Elicit API helpers
// ---------------------------------------------------------------------------

async function elicitFetch(path, options = {}) {
  const response = await fetch(`${ELICIT_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${ELICIT_API_KEY}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Elicit API error ${response.status}: ${body}`);
  }

  return response.json();
}

async function searchPapers(query) {
  return elicitFetch("/search/papers", {
    method: "POST",
    body: JSON.stringify({ query, maxResults: MAX_PAPERS }),
  });
}

async function createReport(researchQuestion) {
  return elicitFetch("/sessions/reports", {
    method: "POST",
    body: JSON.stringify({ researchQuestion }),
  });
}

async function getReport(sessionId) {
  return elicitFetch(`/sessions/reports/${sessionId}`);
}

// ---------------------------------------------------------------------------
// Slack Block Kit formatting
// ---------------------------------------------------------------------------

function formatPaperBlocks(papers, query) {
  const header = {
    type: "section",
    text: {
      type: "mrkdwn",
      text: `*Search results for:* _${escapeMarkdown(query)}_`,
    },
  };

  if (papers.length === 0) {
    return [
      header,
      {
        type: "section",
        text: { type: "mrkdwn", text: "No papers found. Try a broader query." },
      },
    ];
  }

  const blocks = [header, { type: "divider" }];

  for (const paper of papers) {
    const authors = formatAuthors(paper.authors);
    const year = paper.year ?? "n.d.";
    const venue = paper.venue || "";
    const citations = paper.citedByCount ?? 0;
    const doi = paper.doi ? `https://doi.org/${paper.doi}` : null;

    // Title as a link when DOI is available, otherwise bold text
    const title = doi
      ? `<${doi}|${escapeMarkdown(paper.title)}>`
      : `*${escapeMarkdown(paper.title)}*`;

    const meta = [authors, venue, year, `cited by ${citations}`]
      .filter(Boolean)
      .join(" · ");

    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `${title}\n${meta}`,
      },
    });
  }

  blocks.push(
    { type: "divider" },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `Showing ${papers.length} result${papers.length === 1 ? "" : "s"} · Powered by <https://elicit.com|Elicit>`,
        },
      ],
    }
  );

  return blocks;
}

function formatReportKickoffBlocks(researchQuestion, url) {
  return [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Creating report:* _${escapeMarkdown(researchQuestion)}_`,
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `:hourglass_flowing_sand: Your report is being generated. This usually takes 5-15 minutes.\n\n<${url}|Watch progress on Elicit>`,
      },
    },
  ];
}

function formatReportCompleteBlocks(researchQuestion, report) {
  const blocks = [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Report complete:* _${escapeMarkdown(researchQuestion)}_`,
      },
    },
    { type: "divider" },
  ];

  if (report.result?.title) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*${escapeMarkdown(report.result.title)}*`,
      },
    });
  }

  if (report.result?.summary) {
    // Slack sections have a 3000-char limit; truncate gracefully
    const summary = truncate(report.result.summary, 2800);
    blocks.push({
      type: "section",
      text: { type: "mrkdwn", text: summary },
    });
  }

  const buttons = [
    {
      type: "button",
      text: { type: "plain_text", text: "View full report" },
      url: report.url,
      action_id: "view_report",
    },
  ];
  if (report.pdfUrl) {
    buttons.push({
      type: "button",
      text: { type: "plain_text", text: "Download PDF" },
      url: report.pdfUrl,
      action_id: "download_pdf",
    });
  }

  blocks.push({ type: "divider" }, { type: "actions", elements: buttons });

  return blocks;
}

function formatReportPausedBlocks(researchQuestion, url) {
  return [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Report paused:* _${escapeMarkdown(researchQuestion)}_\nThe account ran out of Elicit quota before the report finished. <${url}|Resume it on Elicit> once quota is available.`,
      },
    },
  ];
}

function formatReportFailedBlocks(researchQuestion) {
  return [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Report failed:* _${escapeMarkdown(researchQuestion)}_\nSomething went wrong while generating the report. Please try again or visit <https://elicit.com|elicit.com>.`,
      },
    },
  ];
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function formatAuthors(authors) {
  if (!authors || authors.length === 0) return "";
  if (authors.length <= 2) return authors.join(", ");
  return `${authors.slice(0, 2).join(", ")} et al.`;
}

function escapeMarkdown(text) {
  // Prevent accidental Slack mrkdwn formatting in user-supplied strings
  return text.replace(/[*_~`>]/g, (ch) => `\u200B${ch}`);
}

function truncate(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max) + "…";
}

// ---------------------------------------------------------------------------
// Slash command handler
// ---------------------------------------------------------------------------

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

app.command("/elicit", async ({ command, ack, respond, client }) => {
  // Acknowledge immediately so Slack doesn't show a timeout error.
  // We'll follow up with the actual results via respond().
  await ack();

  const text = (command.text || "").trim();
  const spaceIndex = text.indexOf(" ");
  const subcommand = spaceIndex === -1 ? text : text.slice(0, spaceIndex);
  const argument = spaceIndex === -1 ? "" : text.slice(spaceIndex + 1).trim();

  if (subcommand === "search" && argument) {
    await handleSearch(argument, respond);
  } else if (subcommand === "report" && argument) {
    await handleReport(argument, command.channel_id, respond, client);
  } else {
    await respond({
      response_type: "ephemeral",
      text:
        "Usage:\n• `/elicit search <query>` — search 138M+ academic papers\n• `/elicit report <research question>` — generate a research report",
    });
  }
});

// Acknowledge link button clicks (the URL opens in the browser automatically)
app.action(/^(view_report|download_pdf)$/, async ({ ack }) => {
  await ack();
});

// ---------------------------------------------------------------------------
// Feature: Paper search
// ---------------------------------------------------------------------------

async function handleSearch(query, respond) {
  try {
    const { papers } = await searchPapers(query);
    await respond({
      response_type: "in_channel",
      blocks: formatPaperBlocks(papers, query),
      // Fallback text for notifications
      text: `Search results for: ${query}`,
    });
  } catch (err) {
    console.error("Search failed:", err);
    await respond({
      response_type: "ephemeral",
      text: `Sorry, the search failed. Please try again in a moment.\n_${err.message}_`,
    });
  }
}

// ---------------------------------------------------------------------------
// Feature: Report generation
// ---------------------------------------------------------------------------

async function handleReport(question, channelId, respond, client) {
  let report;
  try {
    report = await createReport(question);
  } catch (err) {
    console.error("Report creation failed:", err);
    await respond({
      response_type: "ephemeral",
      text: `Sorry, I couldn't start the report. Please try again in a moment.\n_${err.message}_`,
    });
    return;
  }

  // Post an initial message that we'll update in-place when the report finishes
  const initialMessage = await client.chat.postMessage({
    channel: channelId,
    blocks: formatReportKickoffBlocks(question, report.url),
    text: `Creating report: ${question}`,
  });

  // Poll in the background — the Slack command has already responded
  pollReportUntilDone(report.sessionId, question, channelId, initialMessage.ts, client)
    .catch((err) => console.error("Report polling failed:", err));
}

async function pollReportUntilDone(sessionId, question, channelId, messageTs, client) {
  const deadline = Date.now() + REPORT_TIMEOUT_MS;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, REPORT_POLL_INTERVAL_MS));

    try {
      const report = await getReport(sessionId);

      if (report.status === "completed") {
        await client.chat.update({
          channel: channelId,
          ts: messageTs,
          blocks: formatReportCompleteBlocks(question, report),
          text: `Report complete: ${question}`,
        });
        return;
      }

      if (report.status === "failed") {
        await client.chat.update({
          channel: channelId,
          ts: messageTs,
          blocks: formatReportFailedBlocks(question),
          text: `Report failed: ${question}`,
        });
        return;
      }

      if (report.status === "pausedForInsufficientQuota") {
        await client.chat.update({
          channel: channelId,
          ts: messageTs,
          blocks: formatReportPausedBlocks(question, report.url),
          text: `Report paused: ${question}`,
        });
        return;
      }
    } catch (err) {
      // Transient polling errors are retryable; log and keep going
      console.error("Polling error (will retry):", err.message);
    }
  }

  // If we get here, we timed out
  await client.chat.update({
    channel: channelId,
    ts: messageTs,
    blocks: formatReportFailedBlocks(question),
    text: `Report timed out: ${question}`,
  });
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

const PORT = process.env.PORT || 3000;

(async () => {
  await app.start(PORT);
  console.log(`Elicit Slack bot running on port ${PORT}`);
})();
