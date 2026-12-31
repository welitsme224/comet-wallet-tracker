import { existsSync, readFileSync } from "node:fs";

const address = /^0x[\da-f]{40}$/i;

function eth(wei: bigint): string {
  const digits = (wei < 0n ? -wei : wei).toString().padStart(19, "0");
  const fraction = digits.slice(-18).replace(/0+$/, "");
  return (wei < 0n ? "-" : "") + digits.slice(0, -18) + (fraction ? "." + fraction : "");
}

export function summarizeTransfers(wallet: unknown, events: unknown) {
  if (typeof wallet !== "string" || !address.test(wallet)) throw new Error("Expected an Ethereum address.");
  if (!Array.isArray(events)) throw new Error("Expected an array of transfers.");
  const target = wallet.toLowerCase();
  const active = new Map<string, { from: string; to: string; wei: bigint }>();
  for (const row of events) {
    if (typeof row?.id !== "string" || !row.id.trim()) throw new Error("Missing transfer ID.");
    // Replays replace an event. A reorg removes it until the indexer reports it again.
    if (row.removed === true) {
      active.delete(row.id);
      continue;
    }
    if ((row.removed !== undefined && row.removed !== false)
      || typeof row.from !== "string" || !address.test(row.from)
      || typeof row.to !== "string" || !address.test(row.to)
      || typeof row.wei !== "string" || !/^\d{1,78}$/.test(row.wei)) {
      throw new Error("Invalid transfer. Use EVM addresses and a decimal wei string.");
    }
    active.set(row.id, { from: row.from.toLowerCase(), to: row.to.toLowerCase(), wei: BigInt(row.wei) });
  }
  let incoming = 0n, outgoing = 0n, transfers = 0;
  for (const { from, to, wei } of active.values()) {
    if (from === to || (from !== target && to !== target)) continue;
    if (to === target) incoming += wei;
    else outgoing += wei;
    transfers++;
  }
  return { transfers, receivedETH: eth(incoming), sentETH: eth(outgoing), netETH: eth(incoming - outgoing) };
}

export function walletActivity(wallet: unknown) {
  const path = existsSync("data/transfers.json") ? "data/transfers.json" : "samples/transfers.json";
  return { source: path, ...summarizeTransfers(wallet, JSON.parse(readFileSync(path, "utf8"))) };
}
