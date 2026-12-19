window.MAXNOW_CODEX_USAGE_DATA = {
  "updatedAt": "2026-12-19 23:03",
  "timezone": "Asia/Shanghai",
  "currency": "USD",
  "pricingBasis": "openai-api-equivalent",
  "pricingSource": "openai-api-pricing",
  "pricingStale": false,
  "sinceDays": 3650,
  "summary": {
    "inputTokens": 16277882,
    "outputTokens": 53289,
    "cacheReadTokens": 16011417,
    "cacheBaseTokens": 16277882,
    "totalTokens": 16331171,
    "estimatedCostUsd": 10.936704,
    "runs": 2,
    "activeSeconds": 1681,
    "completedTurns": 19
  },
  "sources": [
    {
      "key": "codex-windows",
      "label": "Codex Windows",
      "inputTokens": 16277882,
      "outputTokens": 53289,
      "cacheReadTokens": 16011417,
      "cacheBaseTokens": 16277882,
      "totalTokens": 16331171,
      "estimatedCostUsd": 10.936704,
      "runs": 2,
      "activeSeconds": 1681,
      "completedTurns": 19
    }
  ],
  "days": [
    {
      "date": "2026-12-19",
      "sources": [
        "codex-windows"
      ],
      "inputTokens": 16277882,
      "outputTokens": 53289,
      "cacheReadTokens": 16011417,
      "cacheBaseTokens": 16277882,
      "totalTokens": 16331171,
      "estimatedCostUsd": 10.936704,
      "runs": 2,
      "activeSeconds": 1681,
      "completedTurns": 19,
      "byModel": [
        {
          "model": "gpt-5.5",
          "provider": "openai",
          "openrouterModel": null,
          "inputTokens": 16277882,
          "outputTokens": 53289,
          "cacheReadTokens": 16011417,
          "cacheBaseTokens": 16277882,
          "totalTokens": 16331171,
          "estimatedCostUsd": 10.936704,
          "runs": 2,
          "activeSeconds": 1681,
          "completedTurns": 19,
          "pricingEstimated": true,
          "pricingModel": "gpt-5.5"
        }
      ],
      "byTask": [
        {
          "kind": "codex-session",
          "label": "MaxNow",
          "model": "gpt-5.5",
          "inputTokens": 16277882,
          "outputTokens": 53289,
          "cacheReadTokens": 16011417,
          "cacheBaseTokens": 16277882,
          "totalTokens": 16331171,
          "estimatedCostUsd": 10.936704,
          "runs": 2,
          "activeSeconds": 1681,
          "completedTurns": 19,
          "pricingEstimated": true,
          "pricingModel": "gpt-5.5"
        }
      ],
      "pricingEstimated": true
    }
  ],
  "recentRuns": [
    {
      "date": "2026-12-19",
      "timestamp": "2026-12-19T23:02:16+08:00",
      "source": "codex-windows",
      "provider": "openai",
      "model": "gpt-5.5",
      "openrouterModel": null,
      "sessionId": "01a28eb1-e9b4-7833-9117-75009f4be789",
      "runId": "01a28eb1-e9b4-7833-9117-75009f4be789:2026-12-19",
      "kind": "codex-session",
      "label": "MaxNow",
      "inputTokens": 14836883,
      "outputTokens": 47529,
      "cacheReadTokens": 14593939,
      "cacheBaseTokens": 14836883,
      "reasoningOutputTokens": 12957,
      "totalTokens": 14884412,
      "pricingEstimated": true,
      "pricingModel": "gpt-5.5",
      "contextWindow": 258400,
      "tokenCountEvents": 163,
      "activeSeconds": 1379,
      "completedTurns": 15,
      "activeByDate": [
        {
          "date": "2026-12-19",
          "activeSeconds": 1379,
          "completedTurns": 15
        }
      ],
      "estimatedCostUsd": 9.9375595
    },
    {
      "date": "2026-12-19",
      "timestamp": "2026-12-19T22:32:32+08:00",
      "source": "codex-windows",
      "provider": "openai",
      "model": "gpt-5.5",
      "openrouterModel": null,
      "sessionId": "01a28eaf-cb15-7372-9687-4c2613b5c1c4",
      "runId": "01a28eaf-cb15-7372-9687-4c2613b5c1c4:2026-12-19",
      "kind": "codex-session",
      "label": "MaxNow",
      "inputTokens": 1440999,
      "outputTokens": 5760,
      "cacheReadTokens": 1417478,
      "cacheBaseTokens": 1440999,
      "reasoningOutputTokens": 177,
      "totalTokens": 1446759,
      "pricingEstimated": true,
      "pricingModel": "gpt-5.5",
      "contextWindow": 258400,
      "tokenCountEvents": 35,
      "activeSeconds": 302,
      "completedTurns": 4,
      "activeByDate": [
        {
          "date": "2026-12-19",
          "activeSeconds": 302,
          "completedTurns": 4
        }
      ],
      "estimatedCostUsd": 0.999144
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
