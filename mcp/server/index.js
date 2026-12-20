#!/usr/bin/env node
// Korea 2027 support data: MCP server (stdio, JSON-RPC 2.0, no dependencies).
// Tools return the free sample rows and the WURK listing that sells the full file.
'use strict';

const BASE = 'https://raw.githubusercontent.com/GeunwooH/korea-2027-support-data/main/';
const VERSION = '1.2.0';
let catalogCache = null;

async function getText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} -> HTTP ${res.status}`);
  return res.text();
}

async function catalog() {
  if (!catalogCache) catalogCache = JSON.parse(await getText(BASE + 'catalog.json'));
  return catalogCache;
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(v => v !== ''));
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

function summary(d) {
  return {
    dataset: d.dataset, language: d.language, formats: d.formats, rows: d.rows,
    calendarEvents: d.calendarEvents, columns: d.columns, source: d.source,
    dataAsOf: d.dataAsOf, license: d.license, sampleUrls: d.sampleUrls,
    buyUrl: d.buyUrl, productId: d.productId,
  };
}

async function findDataset(name) {
  const c = await catalog();
  const d = c.datasets.find(x => x.dataset === name);
  if (!d) throw new Error(`Unknown dataset "${name}". Known: ${c.datasets.map(x => x.dataset).join(', ')}`);
  return { c, d };
}

const DATASET_ARG = {
  type: 'string',
  enum: ['support-programs-en', 'support-programs-ko', 'startup-deadlines-en', 'startup-deadlines-ko', 'youth-policies-en', 'youth-policies-ko', 'payroll-rates-2027', 'tax-deadlines-2027-en'],
  description: 'Dataset id. -en = English with Korean original kept, -ko = Korean; payroll-rates-2027 = 2027 minimum wage and 4대보험 rates (Korean + English labels); tax-deadlines-2027-en = 2027 tax & social-insurance due dates, holiday-adjusted (English).',
};

const TOOLS = [
  {
    name: 'list_datasets',
    description: 'List the Korea 2027 datasets (support programs, startup deadlines, youth policies, payroll rates, tax deadline calendar): row counts, columns, formats, source portal, data date, license, free sample URLs and the WURK product that sells the full file.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'get_sample',
    description: 'Return the free sample rows (12-15) of one dataset as JSON objects, optionally filtered by a case-insensitive keyword across all fields.',
    inputSchema: {
      type: 'object',
      properties: { dataset: DATASET_ARG, query: { type: 'string', description: 'Optional keyword filter, e.g. "Seoul", "housing", "창업".' } },
      required: ['dataset'], additionalProperties: false,
    },
  },
  {
    name: 'how_to_buy',
    description: 'Explain how to buy the full file of a dataset on WURK, including the account-less x402 USDC purchase request for AI agents. This tool never pays; it only returns the request to send.',
    inputSchema: { type: 'object', properties: { dataset: DATASET_ARG }, required: ['dataset'], additionalProperties: false },
  },
];

async function callTool(name, args = {}) {
  if (name === 'list_datasets') {
    const c = await catalog();
    return { updated: c.updated, datasets: c.datasets.map(summary) };
  }
  if (name === 'get_sample') {
    const { d } = await findDataset(args.dataset);
    const csvUrl = d.sampleUrls.find(u => u.endsWith('.csv'));
    let rows = parseCsv(await getText(csvUrl));
    if (args.query) {
      const q = String(args.query).toLowerCase();
      rows = rows.filter(r => Object.values(r).some(v => v.toLowerCase().includes(q)));
    }
    return {
      dataset: d.dataset, sampleUrl: csvUrl, sampleRows: rows.length, fullRows: d.rows, rows,
      note: `Free sample of ${d.rows} rows. Full file: ${d.buyUrl}. Always confirm deadlines on the official link in each row.`,
    };
  }
  if (name === 'how_to_buy') {
    const { c, d } = await findDataset(args.dataset);
    const product = JSON.parse(await getText(d.productApi));
    const p = product.product || {};
    return {
      dataset: d.dataset, buyUrl: d.buyUrl, productName: p.name,
      customerPrice: p.pricing ? `${p.pricing.displayAmount} ${p.pricing.currency}` : undefined,
      agentPurchase: {
        ...c.purchase,
        body: { productId: d.productId, network: 'base', idempotencyKey: '<new unique key>' },
        steps: [
          'POST the body without account headers to get an x402 quote (HTTP 402 with accepts).',
          'Save the returned private checkout token; pay exactly the quoted USDC requirement with your x402 client.',
          'Retry the same body, key and token with the PAYMENT-SIGNATURE header; files are delivered in the order chat.',
        ],
      },
    };
  }
  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }

async function handle(msg) {
  const { id, method, params } = msg;
  const isNotification = id === undefined;
  if (isNotification) return;
  try {
    if (method === 'initialize') {
      return send({ jsonrpc: '2.0', id, result: {
        protocolVersion: params?.protocolVersion || '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'korea-2027-support-data', version: VERSION },
        instructions: 'Korea 2027 support programs, startup deadlines and youth policies. Free sample rows; full files on WURK.',
      } });
    }
    if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method === 'tools/call') {
      try {
        const out = await callTool(params?.name, params?.arguments);
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 1) }], structuredContent: out } });
      } catch (e) {
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: String(e.message || e) }], isError: true } });
      }
    }
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (e) {
    send({ jsonrpc: '2.0', id, error: { code: -32603, message: String(e.message || e) } });
  }
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  buf += chunk;
  for (let i = buf.indexOf('\n'); i >= 0; i = buf.indexOf('\n')) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); continue; }
    handle(msg);
  }
});
