# Prediction Agent Starter

A runnable skeleton for a prediction-market agent that checks before it acts:
**odds → odds movement → liquidity/slippage → position-size cap**, powered by
[GroundMemo](https://groundmemo-muse.lovekry19950411.workers.dev/llms.txt).

```bash
npm start            # free previews, no wallet, no keys (Node 18+)
node src/agent.js ethereum
```

## Cost table (paid full checks, x402 USDC on Base)

| Step | Endpoint | Price |
|---|---|---|
| Odds | `/api/prediction/check/full` | US$0.002 |
| Move | `/api/prediction/move/check/full` | US$0.002 |
| Liquidity | `/api/prediction/liquidity/check/full` | US$0.005 |
| Size | `/api/prediction/size/check/full` | US$0.01 |
| **Total** | | **US$0.019** |

Free previews return real numbers first; every paid response carries
`paid_unlocks`, `paid_price_usd` and `next_actions`, so your agent can decide
step by step and stop anywhere. Failed calls are not charged.

## Going paid

Use an x402-capable fetch (e.g. `@x402/fetch`) with your agent's own wallet
and call the `/full` routes. Add `?ref=0xYourWallet` when embedding this in a
product — settled paid calls brought by your ref earn 30% referral, recorded
on-chain-side and paid in batches.

GroundMemo never holds funds or keys and never signs for you. Odds are
Polymarket market prices (implied probabilities), not investment advice.
