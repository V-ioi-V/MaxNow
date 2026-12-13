window.MAXNOW_CODEX_USAGE_DATA = {
  "updatedAt": "2026-12-13 23:03",
  "timezone": "Asia/Shanghai",
  "currency": "USD",
  "pricingBasis": "openai-api-equivalent",
  "pricingSource": "openai-api-pricing",
  "pricingStale": false,
  "sinceDays": 3650,
  "summary": {
    "inputTokens": 7847863,
    "outputTokens": 23675,
    "cacheReadTokens": 7692800,
    "cacheBaseTokens": 7847863,
    "totalTokens": 7871538,
    "estimatedCostUsd": 5.331965,
    "runs": 1,
    "activeSeconds": 639,
    "completedTurns": 2
  },
  "sources": [
    {
      "key": "codex-windows",
      "label": "Codex Windows",
      "inputTokens": 7847863,
      "outputTokens": 23675,
      "cacheReadTokens": 7692800,
      "cacheBaseTokens": 7847863,
      "totalTokens": 7871538,
      "estimatedCostUsd": 5.331965,
      "runs": 1,
      "activeSeconds": 639,
      "completedTurns": 2
    }
  ],
  "days": [
    {
      "date": "2026-12-07",
      "sources": [
        "codex-windows"
      ],
      "inputTokens": 7847863,
      "outputTokens": 23675,
      "cacheReadTokens": 7692800,
      "cacheBaseTokens": 7847863,
      "totalTokens": 7871538,
      "estimatedCostUsd": 5.331965,
      "runs": 1,
      "activeSeconds": 639,
      "completedTurns": 2,
      "byModel": [
        {
          "model": "gpt-5.5",
          "provider": "openai",
          "openrouterModel": null,
          "inputTokens": 7847863,
          "outputTokens": 23675,
          "cacheReadTokens": 7692800,
          "cacheBaseTokens": 7847863,
          "totalTokens": 7871538,
          "estimatedCostUsd": 5.331965,
          "runs": 1,
          "activeSeconds": 639,
          "completedTurns": 2,
          "pricingEstimated": true,
          "pricingModel": "gpt-5.5"
        }
      ],
      "byTask": [
        {
          "kind": "codex-session",
          "label": "MaxNow",
          "model": "gpt-5.5",
          "inputTokens": 7847863,
          "outputTokens": 23675,
          "cacheReadTokens": 7692800,
          "cacheBaseTokens": 7847863,
          "totalTokens": 7871538,
          "estimatedCostUsd": 5.331965,
          "runs": 1,
          "activeSeconds": 639,
          "completedTurns": 2,
          "pricingEstimated": true,
          "pricingModel": "gpt-5.5"
        }
      ],
      "pricingEstimated": true
    }
  ],
  "recentRuns": [
    {
      "date": "2026-12-07",
      "timestamp": "2026-12-07T22:19:58+08:00",
      "source": "codex-windows",
      "provider": "openai",
      "model": "gpt-5.5",
      "openrouterModel": null,
      "sessionId": "01a250d6-6b8d-70a3-947d-9a72c9cabe7f",
      "runId": "01a250d6-6b8d-70a3-947d-9a72c9cabe7f:2026-12-07",
      "kind": "codex-session",
      "label": "MaxNow",
      "inputTokens": 7847863,
      "outputTokens": 23675,
      "cacheReadTokens": 7692800,
      "cacheBaseTokens": 7847863,
      "reasoningOutputTokens": 4022,
      "totalTokens": 7871538,
      "pricingEstimated": true,
      "pricingModel": "gpt-5.5",
      "contextWindow": 475000,
      "tokenCountEvents": 61,
      "activeSeconds": 639,
      "completedTurns": 2,
      "activeByDate": [
        {
          "date": "2026-12-07",
          "activeSeconds": 639,
          "completedTurns": 2
        }
      ],
      "estimatedCostUsd": 5.331965
    }
  ],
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
