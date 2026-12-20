# OrbitPay — invoice links on Stellar

OrbitPay lets a freelancer or small shop send a payment link instead of a raw
wallet address: the link carries the destination, amount and an invoice memo,
and the payment settles on Stellar in seconds with the memo attached for
reconciliation.

## What it does
- Generates an `orbitpay://pay?...` invoice link (destination, amount, memo, network).
- Pays the invoice on Stellar testnet with the invoice memo on-chain.
- Verifies the result on Horizon (payee balance + transaction hash).

## Who it is for
Freelancers and micro-merchants in markets where card payments are hard to
accept, who need a shareable link and an auditable memo trail.

## How to run
```bash
npm install
npm start
```
The demo creates two fresh testnet accounts, funds them via friendbot, builds
an invoice link, pays 25 XLM with memo `INV-2026-001`, and prints the
transaction hash and the payee's new balance. No secrets or env vars needed.

## Proof it runs (Stellar testnet)
- Tx hash: `7c569e3327f0347e73fca001135375d284918beababafff3093b39000fc549e1`
- Explorer: https://stellar.expert/explorer/testnet/tx/7c569e3327f0347e73fca001135375d284918beababafff3093b39000fc549e1
- Payee balance after payment: 10025 XLM (10000 friendbot + 25 invoice)

## Honest status
Working testnet demo. Not yet: mainnet, stablecoin (USDC) invoices, QR codes,
a hosted web UI, or split payments. Those are the next steps.
