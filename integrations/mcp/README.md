# Elicit MCP Server

Use Elicit's research tools directly inside Claude, ChatGPT, or any other [MCP](https://modelcontextprotocol.io/)-compatible AI assistant. Search 138M+ academic papers and clinical trials, create literature review reports and systematic reviews, run Research Agent sessions, and work with your library and projects — all without leaving your conversation.

## What you can do

The server's tools fall into the groups below. Less-used actions are grouped into one tool per resource that takes a `method` argument, for example `project_file_read` with `method: "list"`. Older per-action tool names keep working but are no longer listed.

For the full, always-current list of tools, `method` values, and access levels, see the [MCP tool reference](https://docs.elicit.com/#description/mcp-tool-reference) on docs.elicit.com.

| Group | What it covers | Main tools |
|-------|----------------|------------|
| Search | Academic papers (Elicit corpus or PubMed) and clinical trials | `search_papers`, `search_trials` |
| Reports and systematic reviews | Start asynchronous reports and staged systematic reviews, fetch results, recheck full-text rights for a review's papers, list and resume sessions | `create_report`, `get_report`, `create_systematic_review`, `get_systematic_review`, `recheck_full_text_rights`, `list_sessions`, `resume_session` |
| Research Agent sessions | Open-ended or multi-step research with follow-ups | `create_agent_session`, `send_agent_session_message`, `get_agent_session`, `get_agent_session_events`, `stop_agent_session` |
| Research Agent skills and context | Attach built-in or custom skills to a session, and read or change what the agent knows about you and your team | `list_skills`, `create_skill`, `get_agent_context`, `update_agent_context` |
| Research Agent outputs | Artifacts, delivered outputs, and cited sources from a session | `get_agent_session_artifacts`, `get_agent_session_artifact_content`, `download_agent_session_artifact`, `get_agent_session_sources` |
| Library | Search and save sources, manage collections, import PDFs | `search_library`, `get_library_source`, `save_library_sources`, `library_collection_read` (`list`, `get`), `library_collection_write` (`create`, `add_sources`), `import_library_files` |
| Projects and project files | Create and list projects, read a project's summary, manage its context files | `create_project`, `list_projects`, `get_project_summary`, `stage_file_upload`, `project_file_read` (`list`, `read`, `download`), `add_project_file`, `delete_project_file` |
| Sharing | Share or rename Research Agent sessions, reports, and systematic reviews; share projects with people or your organization | `session_sharing_write` (`share`, `revoke`, `set_link_sharing`), `list_session_shares`, `rename_session`, `list_project_shares`, `create_project_share`, `delete_project_share`, `set_project_organization_share` |
| Routines (accounts with routines enabled) | Create, run, and manage routines | `routine_read` (`list`, `get`, `list_runs`), `routine_write` (`create`, `update`, `pause`, `resume`, `restore`, `run`), `archive_routine` |
| Usage and quota | Check usage for the current billing period, resume sessions paused for quota | `get_usage`, `resume_session` |

## Setup

### Claude Desktop

**Via the UI:**

1. Click the icon next to your name and select **Settings**
2. Select **Connectors**
3. Click **Add custom connector**
4. Enter `Elicit` for the name and `https://elicit.com/api/mcp` for the URL
5. Optionally configure tool permissions

**Or via config file** — add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "elicit": {
      "type": "url",
      "url": "https://elicit.com/api/mcp"
    }
  }
}
```

Claude will authenticate via OAuth in your browser when you first use an Elicit tool.

### Claude Code

```bash
claude mcp add --transport http elicit https://elicit.com/api/mcp
```

Then inside Claude Code, run `/mcp`, select the `elicit` server, and choose **Authenticate**. This opens a browser for OAuth login.

### ChatGPT

Elicit is available as a plugin in ChatGPT's plugin directory. Using it requires an Elicit plan with API access (Pro or above).

1. In ChatGPT, open **Plugins** in the sidebar (or go straight to the [Elicit plugin](https://chatgpt.com/plugins/plugin_asdk_app_69fcf53d4d8481919b65501a96bbed02))
2. Search for **Elicit** and select it
3. Select **Install plugin**
4. When prompted, select **Connect** and sign in to your Elicit account

ChatGPT uses Elicit when it's relevant to your request. To call it directly, mention it with `@Elicit` or pick it from **Plugins** in the composer.

**ChatGPT Business, Enterprise, and Edu:** workspace settings control which plugins members can use. Enterprise and Edu workspaces disable new plugins by default, so a workspace admin has to enable Elicit first:

1. Open the [Admin Console](https://admin.openai.com/) and select the ChatGPT workspace
2. Open **Plugins** and select **Elicit**
3. Set it to **Available for installation**, or **Installed for workspace** to install it for everyone
4. In the plugin's **Apps** section, make sure the included Elicit app is enabled (select **Enable** if shown). Installing the plugin and access to its app are separate settings, so members can't use Elicit until the app is enabled too
5. On Enterprise and Edu, if you use role-based access, give the same roles access to both the plugin and its Elicit app

Each member then connects their own Elicit account. If Elicit shows **Disabled by admin**, ask your workspace admin to enable it.

If the Elicit plugin isn't available to your workspace, an admin can add Elicit as a custom MCP server instead: in **Plugins**, select **+** > **Add custom MCP server**, enter `https://elicit.com/api/mcp` as the URL, choose OAuth authentication, then publish it for the workspace.

Tool updates can take a little longer to reach ChatGPT than other clients, because OpenAI runs automated checks before publishing them.

### Other MCP clients

Any MCP client that supports HTTP transport can connect:

- **Server URL:** `https://elicit.com/api/mcp`
- **Auth:** OAuth 2.0 (authorization code flow with PKCE)
- **Discovery:** `https://elicit.com/api/mcp/.well-known/oauth-protected-resource`
- **Auth server metadata:** `https://elicit.com/api/auth/.well-known/oauth-authorization-server`

## Examples

### Example 1: Search for papers on a topic

Ask your assistant to search for papers. The assistant calls `search_papers` with your query.

**You say:**
> Find recent papers on the effects of intermittent fasting on metabolic health

**Tool call (`search_papers`):**
```json
{
  "query": "effects of intermittent fasting on metabolic health",
  "filters": {
    "minYear": 2022
  },
  "maxResults": 10
}
```

**Result:** A list of papers with titles, authors, publication years, abstracts, DOIs, and citation counts.

### Example 2: Create a research report

For deeper analysis, ask for a report. The assistant calls `create_report`, which queues an asynchronous literature review.

**You say:**
> Create a report: What is the evidence for GLP-1 receptor agonists improving cardiovascular outcomes?

**Tool call (`create_report`):**
```json
{
  "researchQuestion": "What is the evidence for GLP-1 receptor agonists improving cardiovascular outcomes?",
  "maxSearchPapers": 100,
  "maxExtractPapers": 20
}
```

**Result:**
```json
{
  "sessionId": "a1b2c3d4-...",
  "status": "processing",
  "url": "https://elicit.com/review/a1b2c3d4-..."
}
```

Reports take 5-15 minutes. The assistant can poll with `get_report` to check progress.

### Example 3: Retrieve a completed report

Once a report is ready, fetch the full summary and body.

**Tool call (`get_report`):**
```json
{
  "sessionId": "a1b2c3d4-...",
  "includeReportBody": true
}
```

**Result:** The report's title, summary, full markdown body with citations, and download links (PDF, DOCX).

### Example 4: Filtered academic search

Use filters to narrow results by study type, year range, journal quality, and more.

**You say:**
> Find RCTs and meta-analyses on SGLT2 inhibitors for heart failure, published since 2020, in top-quartile journals

**Tool call (`search_papers`):**
```json
{
  "query": "SGLT2 inhibitors for heart failure",
  "filters": {
    "minYear": 2020,
    "typeTags": ["RCT", "Meta-Analysis"],
    "maxQuartile": 1
  },
  "maxResults": 20
}
```

### Example 5: Run a systematic review

For rigorous, staged reviews with explicit screening criteria and structured extraction.

**You say:**
> Run a systematic review of whether GLP-1 receptor agonists reduce MACE in adults with type 2 diabetes. Screen for human RCTs and extract the MACE hazard ratios.

**Tool call (`create_systematic_review`):**
```json
{
  "researchQuestion": "Do GLP-1 receptor agonists reduce MACE in adults with type 2 diabetes?",
  "searches": [
    { "query": "GLP-1 receptor agonist cardiovascular outcomes", "maxResults": 200 }
  ],
  "abstractScreening": {
    "criteria": [
      { "name": "Human RCT", "instructions": "The study must be a randomized controlled trial in human adults." }
    ]
  },
  "extraction": {
    "questions": [
      { "name": "MACE hazard ratio", "instructions": "Extract the hazard ratio and 95% CI for MACE." }
    ]
  },
  "generateReport": true
}
```

**Result:** A session ID to poll with `get_systematic_review`. When finished, each stage exposes CSV/XLSX exports, and the report adds PDF, DOCX, and bibliography downloads.

### Example 6: Browse and manage sessions

List your recent reports, reviews, and Research Agent sessions, filter by status, and check which ones are done.

**Tool call (`list_sessions`):**
```json
{
  "limit": 10,
  "status": "completed"
}
```

**Result:** A paginated list of sessions with IDs, types, titles, statuses, creation dates, and URLs. If a session shows `pausedForInsufficientQuota`, `resume_session` picks it back up once quota is available.

## Tool reference

The [MCP tool reference](https://docs.elicit.com/#description/mcp-tool-reference) on docs.elicit.com is generated from the server's tool definitions and lists every tool, its `method` values, and its access level. The parameters below cover the tools used in the examples above.

### search_papers

Search Elicit's corpus of 138M+ academic papers using natural language.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | Yes | Natural language search query (1-2000 chars) |
| `maxResults` | integer | No | Number of results to return (1-10000, default 10) |
| `corpus` | string | No | `"elicit"` (default, full index) or `"pubmed"` |
| `searchMode` | string | No | `"semantic"` (default) or `"keyword"` for Lucene-style queries; keyword mode cannot be combined with `filters` |
| `filters.minYear` | integer | No | Minimum publication year |
| `filters.maxYear` | integer | No | Maximum publication year |
| `filters.typeTags` | string[] | No | Study types: `"Review"`, `"Meta-Analysis"`, `"Systematic Review"`, `"RCT"`, `"Longitudinal"` |
| `filters.maxQuartile` | integer | No | Journal quality filter (1 = top 25%, 4 = all) |
| `filters.includeKeywords` | string[] | No | Papers must contain these keywords |
| `filters.excludeKeywords` | string[] | No | Exclude papers with these keywords |
| `filters.hasPdf` | boolean | No | Only include papers with available PDFs |
| `filters.pubmedOnly` | boolean | No | Restrict to PubMed-indexed papers |
| `filters.retracted` | string | No | `"exclude_retracted"` (default), `"include_retracted"`, or `"only_retracted"` |

### search_trials

Search clinical trials from ClinicalTrials.gov.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | Yes | Natural language search query (1-2000 chars) |
| `maxResults` | integer | No | Number of results to return (1-10000, default 10) |
| `searchMode` | string | No | `"semantic"` (default) or `"keyword"` |
| `trialFilters.phase` | string[] | No | `"NA"`, `"EARLY_PHASE1"`, `"PHASE1"`, `"PHASE2"`, `"PHASE3"`, `"PHASE4"` |
| `trialFilters.recruitmentStatus` | string[] | No | e.g. `"RECRUITING"`, `"COMPLETED"`, `"TERMINATED"` |
| `trialFilters.hasResults` | boolean | No | Only trials with posted results |

### create_report

Create a structured literature review report. Asynchronous — returns immediately with a session ID.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `researchQuestion` | string | Yes | The research question (1-2000 chars) |
| `title` | string | No | Custom report title (auto-generated if omitted) |
| `maxSearchPapers` | integer | No | Papers to search (1-1000, default 50) |
| `maxExtractPapers` | integer | No | Papers to include in the report (1-80, default 10) |
| `isPublic` | boolean | No | Make report publicly accessible (default false) |

### get_report

Fetch a single report by session ID.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sessionId` | string | Yes | The report's session UUID |
| `includeReportBody` | boolean | No | Include the full markdown report body (default false) |

### create_systematic_review

Start a systematic review with configurable search, screening, extraction, and report stages. Only `researchQuestion` is required — with no `searches`, Elicit runs a semantic search on the question itself.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `researchQuestion` | string | Yes | The research question (1-2000 chars) |
| `title` | string | No | Custom review title |
| `protocolDetails` | string | No | Free-form PICO/methodology context used when Elicit generates criteria or the report |
| `searches` | object[] | No | Up to 20 searches: `query` (required), `corpus` (`elicit`/`pubmed`/`clinical_trials`), `searchMode`, `maxResults` |
| `abstractScreening` | object | No | `criteria` (list of `{name, instructions}`) and/or `generate: true` |
| `fulltextScreening` | object | No | `criteria` and/or `reuseAbstractCriteria: true`; requires `abstractScreening` |
| `extraction` | object | No | `questions` (list of `{name, instructions, choices?}`), `generate`, `useFigures` |
| `generateReport` | boolean | No | Generate a final report (requires `extraction`, default false) |
| `isPublic` | boolean | No | Make the review publicly accessible (default false) |

### get_systematic_review

Fetch a systematic review by session ID. Returns status, execution stage, per-stage CSV/XLSX export URLs, and report downloads when finished.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sessionId` | string | Yes | The review's session UUID |
| `includeReportBody` | boolean | No | Include the full report markdown (default false) |

### list_sessions

List the authenticated user's accessible research sessions (reports, systematic reviews, and Research Agent sessions) in one feed, newest first.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | integer | No | Results per page (1-100, default 20) |
| `cursor` | string | No | Pagination cursor from a previous response |
| `type` | string | No | Filter by `"report"`, `"systematicReview"`, or `"agent"` |
| `source` | string | No | Filter by `"api"` or `"user"` |
| `status` | string | No | Filter by `"processing"`, `"pausedForInsufficientQuota"`, `"completed"`, `"failed"`, or `"unknown"` |

### resume_session

Resume a report or review that was paused because the account exceeded its usage limit. Fails while the account is still over its limit.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sessionId` | string | Yes | The paused session's UUID |

## Requirements

- An Elicit account on Pro plan or above
- An MCP-compatible client (Claude Desktop, Claude Code, ChatGPT, etc.)

## API documentation

Full REST API docs: [docs.elicit.com](https://docs.elicit.com)
