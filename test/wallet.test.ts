import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { summarizeTransfers } from "../src/lib/wallet.js";

const wallet = "0x" + "ab".repeat(20);
const other = "0x" + "cd".repeat(20);
const sent = { id: "1", from: wallet, to: other, wei: "1" };

test("the demo counts one deposit and one payment despite a duplicate and a reorg", () => {
  const rows = JSON.parse(readFileSync("samples/transfers.json", "utf8"));
  assert.deepEqual(summarizeTransfers("0x" + "1".repeat(40), rows), {
    transfers: 2, receivedETH: "1.250000000000000001", sentETH: "0.25", netETH: "1.000000000000000001",
  });
});

test("reinstated transfer, case-insensitive address, self transfer and unrelated transfer", () => {
  const rows = [sent, { id: "1", removed: true }, sent, { ...sent, id: "2", to: wallet },
    { ...sent, id: "3", from: other, to: "0x" + "1".repeat(40) }];
  const result = summarizeTransfers(wallet.toUpperCase(), rows);
  assert.equal(result.transfers, 1);
  assert.equal(result.netETH, "-0.000000000000000001");
  assert.equal(summarizeTransfers(wallet, []).netETH, "0");
});

test("rejects invalid input instead of returning partial totals", () => {
  assert.throws(() => summarizeTransfers("not an address", []));
  for (const invalid of [null, { ...sent, wei: 1 }, { ...sent, wei: "-1" }, { ...sent, removed: "true" }]) {
    assert.throws(() => summarizeTransfers(wallet, [sent, invalid]));
  }
});
