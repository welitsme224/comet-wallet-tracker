# Comet Wallet Tracker

Ask the FrostMind Xc000 CLI how much ETH moved into and out of a wallet. The agent calls a TypeScript function that counts each transfer once and respects removals after a chain reorganization.

| [Synthetic example](samples/transfers.json) | ETH |
| --- | ---: |
| Received | 1.250000000000000001 |
| Sent | 0.25 |
| **Net flow** | **+1.000000000000000001** |

Five events describe two surviving transfers. The deposit appears twice and the last event cancels a payment of 0.9 ETH. The [calculator](src/lib/wallet.ts) works in integer wei and preserves the extra wei in the deposit. This is historical net flow over the supplied records. It excludes gas, tokens and any starting balance.

## Try it offline

Use Node.js 22.12 or newer and npm. The tests run without a key.

```sh
git clone https://github.com/welitsme224/comet-wallet-tracker.git
cd comet-wallet-tracker
npm ci
npm run typecheck
npm test
```

## Ask 0GM-2.0

Copy `.env.example` to `.env` and set `ZG_API_KEY` to a key from [0G Private Computer](https://pc.0g.ai/dashboard/api-keys). Model calls use account credit. The client sends the question and the tool result to 0G. Local chat logs and exports live under `data/`.

```sh
npm run tool -- "Summarize ETH flows for 0x1111111111111111111111111111111111111111. Include the source and exact amounts."
```

The tool reads `samples/transfers.json` by default. To use your own export, put an ordered JSON array in `data/transfers.json`. Each transfer needs a stable event ID, two Ethereum addresses and a decimal string in wei. A later entry with the same ID replaces the first. A removal needs only the ID and `removed` set to true. Self-transfers and unrelated wallets are skipped.

## Advent of 0G

- [Door VI · Two tool calls](docs/door-6.md) shows both the starter gift list and the custom wallet summary.
- [Door VII · Memory Card](docs/door-7.md) compares the original wish with a fresh recall four days later.

The project extends the [0G Foundation starter](https://github.com/0gfoundation/advent-of-0g-starter) under its [MIT license](LICENSE). The [client](src/lib/client.ts) keeps the Advent source header. The optional [0gm-memory](https://github.com/0gfoundation/0gm-memory) integration uses the same project key. Install it with `uv tool install 0gm-memory` and check it with `npm run memory -- status`.
