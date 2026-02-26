# Elicit API — Slack Bot

A Slack bot that lets your team search academic papers and generate research reports with slash commands.

## Setup

### 1. Create a Slack app

Go to [api.slack.com/apps](https://api.slack.com/apps) and create a new app. Enable these:

- **Slash command:** `/elicit` pointing to your server's URL (e.g. `https://your-server.com/slack/events`)
- **Bot token scopes:** `commands`, `chat:write`

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your keys:

```
ELICIT_API_KEY=...        # https://elicit.com/settings
SLACK_BOT_TOKEN=xoxb-...  # from Slack app settings
SLACK_SIGNING_SECRET=...   # from Slack app settings
```

### 3. Install and run

```bash
npm install
npm start
```

The bot runs on port 3000 by default (configurable via `PORT` in `.env`).

## Commands

### Search papers

```
/elicit search effects of sleep deprivation on cognitive performance
```

Returns the top 5 matching papers with titles, authors, year, venue, and citation counts. Results are posted to the channel.

### Create a report

```
/elicit report What is the evidence for melatonin improving sleep quality?
```

Posts an initial message with a progress link, then updates it in-place when the report completes (5-15 minutes). The finished message includes the report summary, a link to the full report, and a PDF download button when available.

## How it works

- Built with [@slack/bolt](https://slack.dev/bolt-js/) v4
- Slash commands are acknowledged immediately, then results are sent asynchronously
- Report polling runs in the background with a 20-minute timeout
- Messages use Slack's [Block Kit](https://api.slack.com/block-kit) for rich formatting
