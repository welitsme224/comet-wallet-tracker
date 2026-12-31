# Door VII · The Sleigh Launch

[Comet Wallet Tracker](https://github.com/welitsme224/comet-wallet-tracker) · @welitsme224 · 0GM-2.0

## Memory Card · 31 December 2026

I repeated the Door IV question in a [fresh request](../src/ask.ts) without passing the earlier chat.

```sh
npm run ask -- "What was my Christmas wish?"
```

> **What was my Christmas wish?**
>
> To build an Arkham-like blockchain and smart wallet tracker.

The answer above is an excerpt from the new reply. The lookup took 4.0 seconds and matched the original card word for word.

![Door VII Memory Card with the same answer four days later](memory-card-31-dec.png)

## Original card · 27 December 2026

![Door IV Memory Card with the original question and wish](memory-card-27-dec.png)

## What I built

I started with one question a wallet tracker needs to answer. How much ETH actually moved when an indexer repeats a deposit or retracts a payment? The [new tool](../src/lib/wallet.ts) handles both cases in a local export. The [Door VI run](door-6.md) shows the two surviving transfers and the exact amount down to the last wei.
