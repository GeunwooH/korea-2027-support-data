# Korea 2027 Support Data MCP server

<!-- mcp-name: io.github.GeunwooH/korea-2027-support-data -->

A small MCP server (stdio, Node 18+, no dependencies) that lets an AI agent look at four Korean public datasets (support programs, startup deadlines, youth policies, 2027 payroll rates) before deciding whether to buy the full file.

| Tool | What it returns |
| --- | --- |
| `list_datasets` | Every dataset with row count, columns, formats, source portal, data date, license, free sample URLs and the WURK product link |
| `get_sample` | The free sample rows (5-15) of one dataset as JSON, with an optional keyword filter (`"housing"`, `"창업"`) |
| `how_to_buy` | The live WURK price and the account-less x402 purchase request for the full file. The server never pays or signs anything. |

Dataset ids: `support-programs-en`, `support-programs-ko`, `startup-deadlines-en`, `startup-deadlines-ko`, `youth-policies-en`, `youth-policies-ko`, `payroll-rates-2027` (2027 minimum wage and 4대보험 rates with status and official links), `tax-deadlines-2027-en` (2027 tax & social-insurance due dates moved past weekends and holidays, English, with a 5-event `.ics` sample).

## Install

Claude Desktop and other MCPB clients: download `korea-2027-support-data.mcpb` from the [latest release](https://github.com/GeunwooH/korea-2027-support-data/releases) and open it.

Any stdio MCP client:

```json
{
  "mcpServers": {
    "korea-2027-support-data": {
      "command": "node",
      "args": ["/path/to/korea-2027-support-data/mcp/server/index.js"]
    }
  }
}
```

The server reads [`catalog.json`](../catalog.json) and the sample files from this repository's raw GitHub URLs, so it needs outbound HTTPS and no API key.

## Without MCP

Agents that only speak HTTP can read the same catalog directly:

- https://geunwooh.github.io/korea-2027-support-data/catalog.json
- https://raw.githubusercontent.com/GeunwooH/korea-2027-support-data/main/catalog.json

## License

Server code: MIT. Sample data: CC BY 4.0 (see the repository README).
