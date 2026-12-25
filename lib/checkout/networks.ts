export type NetworkId = "usdt-trc20" | "usdt-bep20" | "usdc-bep20" | "btc";
export type Network = { id: NetworkId; coin: string; chain: string; label: string; explorer: string; validHours: number };

/** Safe to import in the browser. Wallet addresses stay on the server until a quote is made. */
export const networks: Network[] = [
  { id: "usdt-trc20", coin: "USDT", chain: "TRON (TRC20)", label: "USDT TRC20", explorer: "tronscan.org", validHours: 24 },
  { id: "usdt-bep20", coin: "USDT", chain: "BNB Smart Chain (BEP20)", label: "USDT BEP20", explorer: "bscscan.com", validHours: 24 },
  { id: "usdc-bep20", coin: "USDC", chain: "BNB Smart Chain (BEP20)", label: "USDC BEP20", explorer: "bscscan.com", validHours: 24 },
  { id: "btc", coin: "BTC", chain: "Bitcoin", label: "BTC", explorer: "mempool.space", validHours: 3 },
];
export const networkById = new Map(networks.map((n) => [n.id as string, n]));
export type PublicQuote = { network: NetworkId; address: string; amount: string; token: string; expiresAt: number };
