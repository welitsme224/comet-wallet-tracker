# Door VI · The Reindeer Stables

**Comet Wallet Tracker** · 31 December 2026 · 0GM-2.0

I added `summarize_wallet_activity` to the [agent's tool loop](../src/tool.ts). It reads an ordered ETH transfer export, reconciles duplicate and removed events by ID, and returns exact incoming, outgoing and net amounts for one address.

## Starter tool

I asked the agent to add a star chart for Comet. The function saved one gift.

```text
[tool] add_to_gift_list({"person": "Comet", "gift": "star chart"}) -> {"ok":true,"count":1,"list":["Comet: star chart"]}
```

## Wallet tool

I asked for the source, transfer count and exact ETH flows for the sample address. The CLI printed this call and return value.

```text
[tool] summarize_wallet_activity({"address": "0x1111111111111111111111111111111111111111"}) -> {"ok":true,"source":"samples/transfers.json","transfers":2,"receivedETH":"1.250000000000000001","sentETH":"0.25","netETH":"1.000000000000000001"}
```

The [synthetic export](../samples/transfers.json) repeats a deposit and retracts a 0.9 ETH transfer. The two surviving transfers give a net inflow of **1.000000000000000001 ETH**. This result describes the export only.

## Reproduce the check

After [setup](../README.md), run the following commands.

```sh
npm run tool -- "Use add_to_gift_list once to add a star chart for Comet."
npm run tool -- "Use summarize_wallet_activity for 0x1111111111111111111111111111111111111111. Report the source, transfer count and exact ETH amounts."
npm run typecheck
npm test
```

TypeScript passed and all 22 tests passed. The [wallet tests](../test/wallet.test.ts) cover event replay, removal and reinstatement, address casing, precision, unrelated events, self-transfers and malformed inputs.
