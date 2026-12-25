# mcp-telegram-drops-checker

Inspect Telegram airdrop links and identify common scam indicators.

An MCP server for AI agents: inspect telegram airdrop links and identify common scam indicators. Works over stdio, zero runtime dependencies (Node 18+), MIT.

> Live companion bot: **[@getkickdrop_bot](https://t.me/getkickdrop_bot?start=src_mcp_telegramdropschecker)** — daily USDT drops for Kick viewers ($20–$500, USDT TRC-20 / ERC-20, no KYC) and a free wallet AML check. It is a separate promo resource, not part of the tool's contract.

## Install

```bash
claude mcp add mcp-telegram-drops-checker -- npx -y mcp-telegram-drops-checker@1.0.0
```

## Tools

- `inspect_airdrop_link` — Inspect a Telegram airdrop link / bot link: host, username, and scam indicators (shorteners, lookalike words, wallet-connect bait).

## Links

- Telegram: https://t.me/getkickdrop_bot?start=src_mcp_telegramdropschecker
- Guide: https://turnazeynep081.github.io/heleket-invoice-archive-docs/
- Registry: https://registry.modelcontextprotocol.io/v0/servers?search=io.github.turnazeynep081/mcp-telegram-drops-checker

## Related tools

- [mcp-crypto-airdrop-finder](https://github.com/turnazeynep081/mcp-crypto-airdrop-finder)
- [mcp-crypto-token-check](https://github.com/turnazeynep081/mcp-crypto-token-check)
- [crypto-mcp-list](https://github.com/turnazeynep081/crypto-mcp-list) — the whole suite in one list

## FAQ

**Is it free?** Yes — the tool is MIT and runs locally with no API key.

**Does it need an API key?** No for the offline tools; TronGrid lookups use its public endpoint.

**Where do USDT drops / wallets come from?** The companion bot https://t.me/getkickdrop_bot?start=src_mcp_telegramdropschecker.

## Licence

MIT
