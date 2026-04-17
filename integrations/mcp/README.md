# Elicit MCP Server

Use Elicit's research tools directly inside any [MCP](https://modelcontextprotocol.io/)-compatible AI assistant. Search 125M+ academic papers, create literature review reports, and retrieve results — all without leaving your conversation.

## Available tools

| Tool | Description | Read-only |
|------|-------------|-----------|
| `search_papers` | Semantic search across 125M+ academic papers | Yes |
| `create_report` | Create an AI-powered literature review report | No |
| `list_reports` | List your existing reports | Yes |
| `get_report` | Fetch a report's status, summary, and content | Yes |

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
  "reportId": "a1b2c3d4-...",
  "status": "processing",
  "url": "https://elicit.com/reports/a1b2c3d4-..."
}
```

Reports take 5-15 minutes. The assistant can poll with `get_report` to check progress.

### Example 3: Retrieve a completed report

Once a report is ready, fetch the full summary and body.

**Tool call (`get_report`):**
```json
{
  "reportId": "a1b2c3d4-...",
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

### Example 5: Browse and manage reports

List your recent reports, filter by status, and check which ones are done.

**Tool call (`list_reports`):**
```json
{
  "limit": 10,
  "status": "completed"
}
```

**Result:** A paginated list of reports with IDs, titles, statuses, creation dates, and URLs.

## Tool reference

### search_papers

Search Elicit's corpus of 125M+ academic papers using natural language.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | Yes | Natural language search query (1-2000 chars) |
| `maxResults` | integer | No | Number of results to return (1-5000, default 10) |
| `filters.minYear` | integer | No | Minimum publication year |
| `filters.maxYear` | integer | No | Maximum publication year |
| `filters.typeTags` | string[] | No | Study types: `"Review"`, `"Meta-Analysis"`, `"Systematic Review"`, `"RCT"`, `"Longitudinal"` |
| `filters.maxQuartile` | integer | No | Journal quality filter (1 = top 25%, 4 = all) |
| `filters.includeKeywords` | string[] | No | Papers must contain these keywords |
| `filters.excludeKeywords` | string[] | No | Exclude papers with these keywords |
| `filters.hasPdf` | boolean | No | Only include papers with available PDFs |
| `filters.pubmedOnly` | boolean | No | Restrict to PubMed-indexed papers |
| `filters.retracted` | string | No | `"exclude_retracted"` (default), `"include_retracted"`, or `"only_retracted"` |

### create_report

Create a structured literature review report. Asynchronous — returns immediately with a report ID.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `researchQuestion` | string | Yes | The research question (1-2000 chars) |
| `maxSearchPapers` | integer | No | Papers to search (1-5000, default 50) |
| `maxExtractPapers` | integer | No | Papers to include in the report (1-500, default 10) |
| `isPublic` | boolean | No | Make report publicly accessible (default false) |

### list_reports

List the authenticated user's reports.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | integer | No | Results per page (1-100, default 20) |
| `cursor` | string | No | Pagination cursor from a previous response |
| `source` | string | No | Filter by `"api"` or `"user"` |
| `status` | string | No | Filter by `"processing"`, `"completed"`, `"failed"`, or `"unknown"` |

### get_report

Fetch a single report by ID.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `reportId` | string | Yes | The report's UUID |
| `includeReportBody` | boolean | No | Include the full markdown report body (default false) |

## Requirements

- An Elicit account on Pro plan or above
- An MCP-compatible client (Claude Desktop, Claude Code, etc.)

## API documentation

Full REST API docs: [docs.elicit.com](https://docs.elicit.com)
