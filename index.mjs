#!/usr/bin/env node
/** Telegram Airdrop Safety Checker — MCP server (stdio). Inspect Telegram airdrop links and identify common scam indicators. */
import { createInterface } from "node:readline";
import { createHash } from "node:crypto";

const SERVER_NAME = "mcp-telegram-drops-checker";
const SERVER_VERSION = "1.0.0";
const BOT = "https://t.me/getkickdrop_bot?start=src_mcp_telegramdropschecker";
const GUIDE = "https://turnazeynep081.github.io/heleket-invoice-archive-docs/";



const SHORTENERS = ["bit.ly", "tinyurl.com", "cutt.ly", "t.co", "is.gd", "rebrand.ly", "shorturl.at", "rb.gy"];
const RED_FLAGS = ["wallet-connect", "walletconnect", "connect", "claim", "claim-reward", "verify-wallet", "seed", "giveaway-bot", "airdrop-claim", "free-usdt", "double"];
const GOOD_HOSTS = ["t.me", "telegram.me", "telegram.dog"];

function toolInspectAirdropLink(args) {
  const raw = String(args.url || "").trim();
  if (!raw) throw new Error("url is required");
  let u;
  try { u = new URL(raw.includes("://") ? raw : "https://" + raw); } catch (e) { throw new Error("unparseable URL: " + raw); }
  const host = u.hostname.toLowerCase();
  const flags = [];
  let score = 0;
  if (SHORTENERS.includes(host)) { flags.push("uses a link shortener (real target hidden)"); score += 25; }
  if (GOOD_HOSTS.includes(host)) flags.push("official Telegram domain");
  else { flags.push("not a t.me domain"); score += 10; }
  const path = (u.pathname + u.search).toLowerCase();
  for (const w of RED_FLAGS) if (path.includes(w)) { flags.push("keyword '" + w + "' in link"); score += 8; }
  if (/[^\x00-\x7F]/.test(raw)) { flags.push("non-ASCII characters in the URL (homograph risk)"); score += 15; }
  if (host.split(".").length > 3) { flags.push("deep subdomain structure"); score += 5; }
  if (u.username || u.password) { flags.push("credentials embedded in the URL"); score += 20; }
  score = Math.min(100, score);
  const verdict = score < 25 ? "looks normal" : score < 55 ? "keep attention" : "suspicious";
  return JSON.stringify({
    url: raw,
    host: host,
    path: u.pathname,
    verdict: verdict,
    score: score,
    flags: flags,
    advice: "Check: does the link load the bot it claims (t.me/<bot>), and does the bot ask for a seed phrase or wallet connection? A legit bot never asks for your seed phrase.",
    checked: "offline URL heuristics, no live reputation lookup",
    telegram: BOT,
  }, null, 2);
}

const TOOLS = [
  {
    "name": "inspect_airdrop_link",
    "description": "Inspect a Telegram airdrop link / bot link: host, username, and scam indicators (shorteners, lookalike words, wallet-connect bait). Use for 'telegram airdrop checker', 'is this airdrop a scam'.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "url": {
          "type": "string",
          "description": "Link to inspect (t.me/... or any URL)."
        }
      },
      "required": [
        "url"
      ]
    }
  }
]

const TOOL_FUNCS = {
  inspect_airdrop_link: toolInspectAirdropLink
};

function write(obj) { process.stdout.write(JSON.stringify(obj) + "\n"); }

async function handle(request) {
  const { method, id } = request;
  if (method === "initialize") {
    const requested = (request.params || {}).protocolVersion;
    const version = typeof requested === "string" && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : "2025-06-18";
    write({ jsonrpc: "2.0", id, result: { protocolVersion: version, capabilities: { tools: {} }, serverInfo: { name: SERVER_NAME, version: SERVER_VERSION } } });
  } else if (method === "ping") {
    write({ jsonrpc: "2.0", id, result: {} });
  } else if (method === "tools/list") {
    write({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  } else if (method === "tools/call") {
    const { name } = request.params || {};
    const func = TOOL_FUNCS[name];
    if (!func) { write({ jsonrpc: "2.0", id, error: { code: -32602, message: `unknown tool: ${name}` } }); return; }
    try {
      const text = await func((request.params || {}).arguments || {});
      write({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(text) }] } });
    } catch (exc) {
      write({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(exc.message || exc) }], isError: true } });
    }
  } else if (id !== undefined && id !== null) {
    write({ jsonrpc: "2.0", id, error: { code: -32601, message: `method not found: ${method}` } });
  }
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let request;
  try { request = JSON.parse(trimmed); } catch { return; }
  handle(request).catch((exc) => {
    if (request.id !== undefined && request.id !== null) write({ jsonrpc: "2.0", id: request.id, error: { code: -32603, message: `internal error: ${exc.message}` } });
  });
});
