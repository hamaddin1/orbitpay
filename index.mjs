// OrbitPay — Stellar testnet invoice & split-payment demo
// Creates funded testnet accounts (friendbot), sends a payment with an
// invoice memo, then verifies the transaction on Horizon.
import * as StellarSdk from "@stellar/stellar-sdk";

const server = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");

async function fund(pub) {
  const r = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(pub)}`);
  if (!r.ok) throw new Error("friendbot failed: " + r.status);
  return r.json();
}

export function makeInvoice({ to, amount, memo }) {
  const params = new URLSearchParams({ to, amount: String(amount), memo, network: "testnet" });
  return `orbitpay://pay?${params.toString()}`;
}

export async function runDemo() {
  const payer = StellarSdk.Keypair.random();
  const payee = StellarSdk.Keypair.random();
  console.log("Payer :", payer.publicKey());
  console.log("Payee :", payee.publicKey());
  await fund(payer.publicKey());
  await fund(payee.publicKey());
  console.log("Both accounts funded by friendbot (testnet).");

  const invoice = makeInvoice({ to: payee.publicKey(), amount: "25", memo: "INV-2026-001" });
  console.log("Invoice link:", invoice);

  const acctRes = await (await fetch(`https://horizon-testnet.stellar.org/accounts/${payer.publicKey()}`)).json();
  const account = new StellarSdk.Account(payer.publicKey(), acctRes.sequence);
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(StellarSdk.Operation.payment({
      destination: payee.publicKey(),
      asset: StellarSdk.Asset.native(),
      amount: "25",
    }))
    .addMemo(StellarSdk.Memo.text("INV-2026-001"))
    .setTimeout(60)
    .build();
  tx.sign(payer);
  const body = new URLSearchParams({ tx: tx.toXDR() });
  const submitRes = await fetch("https://horizon-testnet.stellar.org/transactions", { method: "POST", body });
  const res = await submitRes.json();
  if (!submitRes.ok) throw new Error("submit failed: " + JSON.stringify(res).slice(0, 400));
  console.log("Payment submitted. Tx hash:", res.hash);
  console.log("Explorer: https://stellar.expert/explorer/testnet/tx/" + res.hash);

  const payeeAcct = await (await fetch(`https://horizon-testnet.stellar.org/accounts/${payee.publicKey()}`)).json();
  const xlm = payeeAcct.balances.find(b => b.asset_type === "native");
  console.log("Payee XLM balance now:", xlm.balance);
  return { payer: payer.publicKey(), payee: payee.publicKey(), hash: res.hash, invoice };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runDemo().catch(e => { console.error(e); process.exit(1); });
}
