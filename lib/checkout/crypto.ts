import { randomInt } from "node:crypto";
import { hasSecret, sameText, sign } from "../keys";
import { amountDue, isBilling, isPaidPlan, type Billing, type PaidPlan } from "../plans";
import { networkById, type NetworkId, type PublicQuote } from "./networks";

/*
 * How a payment is tied to a customer without a database:
 * each quote gets its own exact amount (up to 1 dollar below the price) and is signed. A
 * transaction only counts when it pays that amount to that address in time.
 */
type Quote = { plan: PaidPlan; billing: Billing; network: NetworkId; address: string; units: string; iat: number };

export class CheckoutError extends Error {
  constructor(public code: string, public status: number) { super(code); }
}

const TRON = process.env.TRON_API_URL || "https://api.trongrid.io";
const BSC = process.env.BSC_RPC_URL || "https://bsc-dataseed.binance.org";
const BTC = process.env.BTC_API_URL || "https://mempool.space/api";

const USDT_TRON = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
const TOKENS_BSC: Partial<Record<NetworkId, string>> = {
  "usdt-bep20": "0x55d398326f99059ff775485246999027b3197955",
  "usdc-bep20": "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d",
};
const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const BSC_CONFIRMATIONS = 15;
const decimals = (n: NetworkId) => (n === "btc" ? 8 : n === "usdt-trc20" ? 6 : 18);

function wallet(network: NetworkId) {
  const value = (network === "btc" ? process.env.WALLET_BTC : network === "usdt-trc20" ? process.env.WALLET_TRC20 : process.env.WALLET_BEP20)?.trim();
  const shape = network === "btc" ? /^(bc1[a-z0-9]{25,71}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/ : network === "usdt-trc20" ? /^T[1-9A-HJ-NP-Za-km-z]{33}$/ : /^0x[0-9a-fA-F]{40}$/;
  if (!value || !hasSecret) throw new CheckoutError("not_configured", 503);
  if (!shape.test(value)) {
    console.error(`The wallet address for ${network} has the wrong format.`);
    throw new CheckoutError("not_configured", 503);
  }
  return value;
}

async function json(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(9000) }).catch(() => null);
  if (res?.status === 404 || res?.status === 400) return null;
  if (!res?.ok) throw new CheckoutError("network_down", 502);
  return res.json();
}

let btcPrice = { usd: 0, at: 0 };
async function btcUsd() {
  if (Date.now() - btcPrice.at < 60_000) return btcPrice.usd;
  const usd = Number((await json(`${BTC}/v1/prices`))?.USD);
  if (!(usd > 0)) throw new CheckoutError("network_down", 502);
  btcPrice = { usd, at: Date.now() };
  return usd;
}

function format(units: bigint, places: number) {
  const text = units.toString().padStart(places + 1, "0");
  const fraction = text.slice(-places).replace(/0+$/, "");
  return text.slice(0, -places) + (fraction ? `.${fraction}` : "");
}

export async function createQuote(plan: PaidPlan, billing: Billing, network: NetworkId): Promise<PublicQuote> {
  const address = wallet(network);
  const usd = amountDue("USD", plan, billing);
  const places = decimals(network);
  const units = network === "btc"
    ? BigInt(Math.round((usd / (await btcUsd())) * 1e8) - randomInt(1, 1000))
    : BigInt(usd * 10_000 - randomInt(1, 10_000)) * BigInt(10) ** BigInt(places - 4);
  const quote: Quote = { plan, billing, network, address, units: units.toString(), iat: Date.now() };
  const body = Buffer.from(JSON.stringify(quote)).toString("base64url");
  return {
    network, address, amount: format(units, places), token: `${body}.${sign(`quote:${body}`, 64)}`,
    expiresAt: quote.iat + networkById.get(network)!.validHours * 3_600_000,
  };
}

export function readQuote(token: string): Quote {
  const [body, mac] = token.split(".");
  if (!hasSecret) throw new CheckoutError("not_configured", 503);
  if (!body || !mac || !sameText(mac, sign(`quote:${body}`, 64))) throw new CheckoutError("bad_quote", 400);
  const quote = JSON.parse(Buffer.from(body, "base64url").toString()) as Quote;
  quote.billing ??= "monthly"; // quotes made before yearly billing
  if (!isPaidPlan(quote.plan) || !isBilling(quote.billing) || !networkById.has(quote.network)) throw new CheckoutError("bad_quote", 400);
  return quote;
}

export const cleanTxid = (v: string) => v.trim().toLowerCase().replace(/^0x/, "");

/** Finds the payment on the blockchain. Returns its time, or throws a CheckoutError that says what is wrong. */
export async function verifyPayment(quote: Quote, txid: string): Promise<number> {
  const paid = quote.network === "btc" ? await findBtc(quote, txid) : quote.network === "usdt-trc20" ? await findTron(quote, txid) : await findBsc(quote, txid);
  if (!paid.amounts.length) throw new CheckoutError("wrong_address", 422);
  if (!paid.amounts.some((a) => a === BigInt(quote.units))) throw new CheckoutError("wrong_amount", 422);
  // Bitcoin block times can be up to two hours off.
  const early = quote.network === "btc" ? 2 * 3_600_000 : 5 * 60_000;
  const late = networkById.get(quote.network)!.validHours * 3_600_000;
  if (paid.time < quote.iat - early || paid.time > quote.iat + late) throw new CheckoutError("wrong_time", 422);
  return paid.time;
}

type Found = { amounts: bigint[]; time: number };

async function findTron(quote: Quote, txid: string): Promise<Found> {
  const query = new URLSearchParams({ only_confirmed: "true", only_to: "true", limit: "200", contract_address: USDT_TRON, min_timestamp: String(quote.iat - 3_600_000) });
  const headers: Record<string, string> = process.env.TRONGRID_API_KEY ? { "TRON-PRO-API-KEY": process.env.TRONGRID_API_KEY } : {};
  const data = await json(`${TRON}/v1/accounts/${quote.address}/transactions/trc20?${query}`, { headers });
  type Row = { transaction_id: string; to: string; type: string; value: string; block_timestamp: number; token_info?: { address?: string } };
  const rows = ((data?.data ?? []) as Row[]).filter((r) => r.transaction_id.toLowerCase() === txid);
  if (!rows.length) throw new CheckoutError("not_found", 404);
  return {
    amounts: rows.filter((r) => r.type === "Transfer" && r.to === quote.address && r.token_info?.address === USDT_TRON).map((r) => BigInt(r.value)),
    time: rows[0].block_timestamp,
  };
}

async function rpc(method: string, params: unknown[]) {
  const data = await json(BSC, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  if (!data || data.error) throw new CheckoutError("network_down", 502);
  return data.result;
}

async function findBsc(quote: Quote, txid: string): Promise<Found> {
  const receipt = await rpc("eth_getTransactionReceipt", [`0x${txid}`]);
  if (!receipt) throw new CheckoutError("not_found", 404);
  if (receipt.status !== "0x1") throw new CheckoutError("wrong_address", 422);
  const [head, block] = await Promise.all([rpc("eth_blockNumber", []), rpc("eth_getBlockByNumber", [receipt.blockNumber, false])]);
  if (!block || Number(head) - Number(receipt.blockNumber) < BSC_CONFIRMATIONS) throw new CheckoutError("unconfirmed", 409);
  const to = `0x${quote.address.slice(2).toLowerCase().padStart(64, "0")}`;
  type Log = { address: string; topics: string[]; data: string };
  return {
    amounts: (receipt.logs as Log[])
      .filter((l) => l.address.toLowerCase() === TOKENS_BSC[quote.network] && l.topics[0] === TRANSFER && l.topics[2]?.toLowerCase() === to)
      .map((l) => BigInt(l.data)),
    time: Number(block.timestamp) * 1000,
  };
}

async function findBtc(quote: Quote, txid: string): Promise<Found> {
  const tx = await json(`${BTC}/tx/${txid}`);
  if (!tx) throw new CheckoutError("not_found", 404);
  if (!tx.status?.confirmed) throw new CheckoutError("unconfirmed", 409);
  type Out = { scriptpubkey_address?: string; value: number };
  return {
    amounts: (tx.vout as Out[]).filter((o) => o.scriptpubkey_address === quote.address).map((o) => BigInt(o.value)),
    time: tx.status.block_time * 1000,
  };
}
