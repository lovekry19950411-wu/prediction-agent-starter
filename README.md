# Prediction Agent Starter

A runnable skeleton for a prediction-market agent that checks before it acts:
**odds → odds movement → liquidity/slippage → position-size cap**, powered by
[GroundMemo](https://groundmemo-muse.lovekry19950411.workers.dev/llms.txt).
One run replaces market search + price-history diffing + order-book walking +
fee/size math that your agent would otherwise assemble itself.

## Quickstart (under 5 minutes)

```bash
# 1. clone and run the free flow — no wallet, no keys, no dependencies (Node 18+)
git clone --depth 1 https://github.com/lovekry19950411-wu/prediction-agent-starter && cd prediction-agent-starter && npm start
# 2. set your referral wallet ONCE (30% of settled paid calls your
#    integration brings accrues to it; already wired into every paid URL)
export GROUNDMEMO_REF=0xYourBaseWalletAddressHere
# 3. try another market, or the paid depth (prints the x402 quote until you
#    wire a paying fetch — see below)
node src/agent.js ethereum
npm start -- --paid
```

Replace `0xYourBaseWalletAddressHere` with your real Base wallet
(`0x` + 40 hex chars). The placeholder in `src/agent.js` is only a fallback;
paid mode warns loudly if no real ref is set, instead of silently earning
nothing. See `.env.example`.

Example output (free flow):

```
1) odds: 5 markets for "bitcoin", top quote_quality=tight_active
2) move: will-satoshi-move-any-bitcoin-in-2026 movement_quality=no_material_move (24h -0.1pp)
3) liquidity: verdict=thin exit=exit_ok spread_bps=952
4) size: verdict=pass cap_usd=20
```

That is the agent flow: a user asks about a market, the agent runs this one
check, and answers from four verdicts — or stops early when liquidity or
movement already says "skip".

## Cost table (paid full checks, x402 USDC on Base; prediction also Solana)

| Step | Endpoint | Price |
|---|---|---|
| Odds | `/api/prediction/check/full` | US$0.002 |
| Move | `/api/prediction/move/check/full` | US$0.002 |
| Liquidity | `/api/prediction/liquidity/check/full` | US$0.005 |
| Size | `/api/prediction/size/check/full` | US$0.01 |
| **Total** | | **US$0.019** |

Free previews return real numbers first; responses carry `paid_unlocks`,
`paid_price_usd` and `next_actions`, so your agent can decide step by step
and stop anywhere. Failed calls are not charged.

## Going paid

`--paid` already calls the `/full` routes with your `?ref=` attached. To
settle, swap the global `fetch` in `src/agent.js` for an x402-capable fetch
(e.g. `@x402/fetch`) backed by your agent's own wallet, and set per-call /
daily caps in that client. Until then, paid mode prints the HTTP 402 quote
and exits cleanly — nothing is charged.

Referral: 30% of each settled paid call brought by your ref accrues to your
wallet (self-referral excluded), recorded in the GroundMemo ledger and paid
out in batches. Check it free: `GET /api/referral/check?address=<wallet>` on
the API base URL.

GroundMemo never holds funds or keys and never signs for you. Odds are
Polymarket market prices (implied probabilities), not investment advice and
not a bet recommendation. No yield or return is promised.

## Recommended: one-call prediction workflow (US$0.015)

Instead of buying the four steps separately (US$0.019 total), call the
bundled workflow — odds → move → liquidity → size in one report:

```bash
# Free preview (no wallet, no key)
curl "https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/workflow/check?q=bitcoin&amount_usd=100&bankroll_usd=1000"
# Paid full report: GET /api/prediction/workflow/check/full?... — US$0.015 via x402
# (saves US$0.004 vs the four separate paid steps; failed calls are not charged)
```

GroundMemo today: 33 x402 shops / 38 MCP tools, USDC payment on six chains
(Base, Solana, Polygon, Arbitrum, World, Monad) for the core prediction
shops. Honest early numbers as of 2026-12-30: 20 external settled paid calls,
0.072 USDC total, 10 external payers. Small and real — no scale claims.
Informational only, not investment advice.
