# Elicit API Examples

Code examples and integrations for the [Elicit API](https://docs.elicit.com). Search 138M+ academic papers and clinical trials, and create AI-powered research reports and systematic reviews.

## Setup

Get your API key in [account settings](https://elicit.com/settings), then:

```bash
export ELICIT_API_KEY="your-api-key"
```

## Examples

Standalone scripts in three languages, each covering the same six operations, from basic search through systematic reviews.

| Directory | Language | Prerequisites |
|-----------|----------|---------------|
| [curl/](curl/) | Shell | `curl`, `jq` |
| [javascript/](javascript/) | Node.js 18+ | None (native `fetch`) |
| [python/](python/) | Python 3.7+ | `requests` |

## Integrations

| Directory | Description |
|-----------|-------------|
| [integrations/cli/](integrations/cli/) | Full-featured command-line tool (zero dependencies, Python stdlib only) |
| [integrations/slack-bot/](integrations/slack-bot/) | Slack bot with `/elicit search` and `/elicit report` slash commands |
| [integrations/claude-code-skill/](integrations/claude-code-skill/) | Natural-language research inside [Claude Code](https://docs.anthropic.com/en/docs/claude-code) |
| [integrations/mcp/](integrations/mcp/) | MCP server for Claude Desktop, Claude Code, ChatGPT, and other MCP clients |

## API documentation

Full docs: [docs.elicit.com](https://docs.elicit.com)
