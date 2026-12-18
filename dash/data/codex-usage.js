window.MAXNOW_CODEX_USAGE_DATA = {
  "updatedAt": "2026-12-18 20:19",
  "timezone": "Asia/Shanghai",
  "currency": "USD",
  "pricingBasis": "openai-api-equivalent",
  "pricingSource": "openai-api-pricing",
  "pricingStale": false,
  "sinceDays": 3650,
  "summary": {
    "inputTokens": 0,
    "outputTokens": 0,
    "cacheReadTokens": 0,
    "cacheBaseTokens": 0,
    "totalTokens": 0,
    "estimatedCostUsd": 0.0,
    "runs": 0,
    "activeSeconds": 0,
    "completedTurns": 0
  },
  "sources": [],
  "days": [],
  "recentRuns": [],
  "pricingSnapshot": [
    {
      "model": "gpt-5.4",
      "pricing": {
        "input": 2.5,
        "cachedInput": 0.25,
        "output": 15.0
      }
    },
    {
      "model": "gpt-5.4-mini",
      "pricing": {
        "input": 0.75,
        "cachedInput": 0.075,
        "output": 4.5
      }
    },
    {
      "model": "gpt-5.5",
      "pricing": {
        "input": 5.0,
        "cachedInput": 0.5,
        "output": 30.0
      }
    }
  ],
  "notes": [
    "Codex usage is collected as per-event deltas from local session token_count events.",
    "Inherited history in forked session files is deduplicated within each session tree.",
    "Active time is the sum of completed task duration_ms values; idle time between turns is excluded.",
    "No prompt or response body is exported into this ledger.",
    "estimatedCostUsd is an OpenAI API-equivalent estimate, not an actual Codex subscription bill."
  ],
  "sourcePath": "C:\\Users\\a\\.codex"
};
