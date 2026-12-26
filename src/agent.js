// Prediction agent starter — checks before it acts:
// odds -> move -> liquidity -> size, in one run.
//
// Free by default: `npm start` (Node 18+, no wallet, no keys, no deps).
// Paid depth: `npm start -- --paid` calls the /full routes (US$0.019 total
// via x402). Without an x402-capable fetch wired in, paid mode prints the
// HTTP 402 quote instead of crashing — wire @x402/fetch with your agent's
// own wallet to actually settle (see README). Failed calls are not charged.
//
// Referral is ON by default in the code path: set GROUNDMEMO_REF once to
// your Base wallet and every paid call carries ?ref= automatically; 30% of
// each settled call your integration brings accrues to that wallet.
const BASE = process.env.GROUNDMEMO_URL || "https://groundmemo-muse.lovekry19950411.workers.dev";
const REF = process.env.GROUNDMEMO_REF || "0xREPLACE_WITH_YOUR_BASE_WALLET"; // <- set GROUNDMEMO_REF, or replace this
const refValid = /^0x[0-9a-fA-F]{40}$/.test(REF);
const args = process.argv.slice(2);
const PAID = args.includes("--paid");
const query = args.find((a) => !a.startsWith("--")) || "bitcoin";
if (PAID && !refValid) {
  console.log("Note: GROUNDMEMO_REF is not set to a real Base wallet, so no 30% referral will accrue.");
  console.log("      export GROUNDMEMO_REF=0xYourBaseWalletAddressHere  (0x + 40 hex chars)");
}
async function get(path) {
  const sep = path.includes("?") ? "&" : "?";
  const url = PAID
    ? `${BASE}${path.replace("?", "/full?")}${refValid ? `${sep}ref=${REF}` : ""}`
    : `${BASE}${path}`;
  const r = await fetch(url);
  const body = await r.json().catch(() => ({}));
  if (r.status === 402) return { payment_required: true, quote: body };
  if (!r.ok) throw new Error(`${path} -> ${r.status} ${JSON.stringify(body).slice(0, 160)}`);
  return body;
}
const odds = await get(`/api/prediction/check?q=${encodeURIComponent(query)}&limit=5`);
if (odds.payment_required) {
  console.log("Paid mode: server quoted HTTP 402 (x402, USDC on Base or Solana).");
  console.log("Wire an x402-capable fetch (@x402/fetch) with your agent's wallet to settle;");
  console.log("your ref is already attached to every paid URL. Quote:", JSON.stringify(odds.quote).slice(0, 400));
  process.exit(0);
}
const first = odds.markets?.[0] || odds.results?.[0];
console.log(`1) odds: ${odds.market_count} markets for "${query}"${first ? `, top quote_quality=${first.quote_quality ?? "?"}` : ""}`);
const slug = first?.slug;
if (slug) {
  const move = await get(`/api/prediction/move/check?slug=${encodeURIComponent(slug)}`);
  console.log(`2) move: ${slug} movement_quality=${move.movement_quality ?? move.movement_grade ?? "see payload"} (24h ${move.change_24h_pp ?? "?"}pp)`);
  const liq = await get(`/api/prediction/liquidity/check?slug=${encodeURIComponent(slug)}&amount_usd=100`);
  console.log(`3) liquidity: verdict=${liq.verdict ?? "see payload"} exit=${liq.exit_verdict ?? "?"} spread_bps=${liq.spread_bps ?? "?"}`);
}
const price = first?.outcomes?.[0]?.price;
const size = await get(`/api/prediction/size/check?probability=${price > 0 && price < 1 ? price : 0.6}&price=${price > 0 && price < 1 ? price : 0.5}&bankroll_usd=1000&max_loss_pct=2`);
console.log(`4) size: verdict=${size.verdict ?? "see payload"} cap_usd=${size.conservative_cap_usd ?? "?"}`);
console.log(PAID
  ? "Paid flow done: US$0.019 total via x402 (ref attached by default)."
  : "Free flow done (US$0). Paid full flow: odds 0.002 + move 0.002 + liquidity 0.005 + size 0.01 = US$0.019 — try: npm start -- --paid");
console.log("One run replaced: market search + price-history diff + order-book walk + fee/size math.");
console.log("Next actions from the API:", JSON.stringify((odds.next_actions ?? []).map((a) => a.action)));
