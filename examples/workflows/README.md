# Ready-to-Import n8n Example Workflows

Import any JSON file below into n8n (**Workflows -> Import from File**) and bind your `EveryInfra API` credential (176 live platforms, 1,784 Data APIs, 11 categories + 17 AI search tools under one key).

| Workflow JSON | Problem Solved | Verified Live Endpoints Used |
|---|---|---|
| [`amazon-paapi-fallback-monitor.json`](./amazon-paapi-fallback-monitor.json) | Automatically falls back when Amazon PA-API returns `403` / `429`, normalizes price & rating, logs to Google Sheets and alerts Slack | `amazon/profile` (`$1.389/1K` sync), `amazon/reviews` (`$1.389/1K` sync) |
| [`tiktok-shop-coupang-price-review-watch.json`](./tiktok-shop-coupang-price-review-watch.json) | Tracks cross-border competitor SKU prices and flags low-star reviews across TikTok Shop, Coupang, and Shopee | `tiktok/shop_product_detail` (`$0.792/1K`), `tiktok/shop_product_reviews` (`$0.764/1K`), `coupang/product_detail` (`$2.444/1K`), `shopee/reviews` (`$13.069/1K`) |
| [`xhs-douyin-trend-ai-digest.json`](./xhs-douyin-trend-ai-digest.json) | Pulls viral Xiaohongshu (RedNote) & Douyin posts without cookies, ranks top engagement, summarizes hooks via LLM, and posts to Slack | `xiaohongshu/search` (`$5.556/1K` sync), `douyin/search` (`$8.333/1K` sync) |

> Need API docs or endpoint parameters? See [everyinfra.com/en/docs](https://everyinfra.com/en/docs).
