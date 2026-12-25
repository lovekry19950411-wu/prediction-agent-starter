// Prediction agent starter — runs the full check flow on free previews.
// No wallet, no keys, no dependencies: `npm start` (Node 18+).
// Paid full flow costs US$0.019 total via x402 (see README).
const BASE = process.env.GROUNDMEMO_URL || "https://groundmemo-muse.lovekry19950411.workers.dev";
const query = process.argv[2] || "bitcoin";
async function get(path) {
  const r = await fetch(`${BASE}${path}`);
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${path} -> ${r.status} ${JSON.stringify(body).slice(0, 160)}`);
  return body;
}
const odds = await get(`/api/prediction/check?q=${encodeURIComponent(query)}`);
console.log(`1) odds: ${odds.market_count} markets for "${query}"`);
const first = odds.markets?.[0] || odds.results?.[0];
const slug = first?.slug;
if (slug) {
  const move = await get(`/api/prediction/move/check?slug=${encodeURIComponent(slug)}`);
  console.log(`2) move: ${slug} verdict=${move.verdict ?? move.spike_level ?? "see payload"}`);
  const liq = await get(`/api/prediction/liquidity/check?slug=${encodeURIComponent(slug)}&amount_usd=100`);
  console.log(`3) liquidity: verdict=${liq.verdict ?? "see payload"}`);
}
const size = await get(`/api/prediction/size/check?probability=0.6&price=0.5&bankroll_usd=1000&max_loss_pct=2`);
console.log(`4) size: verdict=${size.verdict ?? "see payload"}`);
console.log("Free flow done. Paid full flow: odds 0.002 + move 0.002 + liquidity 0.005 + size 0.01 = US$0.019 via x402.");
console.log("Next actions from the API:", JSON.stringify(odds.next_actions ?? [], null, 2).slice(0, 800));
