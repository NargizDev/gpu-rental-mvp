export const CONTRACT_ADDRESSES = {
  token: "0x136bDfcB8179A9A31b51008952419730E7A8A6B7",
  reputation: "0xcef0A58314318F708755CAbBD7cE3beaBec8B992",
  marketplace: "0x395ea1Cd7a5d0aE7B1bb55C7dBe26aC8933eF36D",
} as const;

export const AMOY_CHAIN_ID = 80002;

export const POLYGONSCAN_BASE = "https://amoy.polygonscan.com";

export const ONCHAIN_LISTING_ID = BigInt(
  import.meta.env.VITE_ONCHAIN_LISTING_ID ?? "0",
);

export function polygonscanTx(hash: string) {
  return `${POLYGONSCAN_BASE}/tx/${hash}`;
}

export function polygonscanAddress(address: string) {
  return `${POLYGONSCAN_BASE}/address/${address}`;
}
