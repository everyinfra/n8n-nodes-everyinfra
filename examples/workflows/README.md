# Ready-to-Import n8n Example Workflows

Import any JSON file below into n8n (**Workflows -> Import from File**) and bind your `EveryInfra API` credential (184 live platforms, 1,913 Data APIs, 11 categories + 17 AI search tools under one key).

| Workflow JSON | Problem Solved | Verified Live Endpoints Used |
|---|---|---|
| [`amazon-paapi-fallback-monitor.json`](./amazon-paapi-fallback-monitor.json) | Automatically falls back when Amazon PA-API returns `403` / `429`, normalizes price & rating, logs to Google Sheets and alerts Slack | `amazon/profile` (`$1.389/1K` sync), `amazon/reviews` (`$1.389/1K` sync) |
| [`tiktok-shop-coupang-price-review-watch.json`](./tiktok-shop-coupang-price-review-watch.json) | Tracks cross-border competitor SKU prices and flags low-star reviews across TikTok Shop, Coupang, and Shopee | `tiktok/shop_product_detail` (`$0.792/1K`), `tiktok/shop_product_reviews` (`$0.764/1K`), `coupang/product_detail` (`$2.444/1K`), `shopee/reviews` (`$13.069/1K`) |
| [`xhs-douyin-trend-ai-digest.json`](./xhs-douyin-trend-ai-digest.json) | Pulls viral Xiaohongshu (RedNote) & Douyin posts without cookies, ranks top engagement, summarizes hooks via LLM, and posts to Slack | `xiaohongshu/search` (`$5.556/1K` sync), `douyin/search` (`$8.333/1K` sync) |

> Need API docs or endpoint parameters? See [everyinfra.com/en/docs](https://everyinfra.com/en/docs).

## Featured n8n (`@0.2.12`) & Make.com Blueprints (`../../templates/`)

| Use Case | n8n (`@0.2.12`) JSON | Make.com Blueprint JSON |
|---|---|---|
| Google CSE 2027 Sunset + SerpApi Failover | [View](../../templates/n8n-google-cse-2027-replacement-serpapi-fallback.json) · [Raw](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/n8n-google-cse-2027-replacement-serpapi-fallback.json) | [View](../../templates/make-google-cse-2027-replacement-serpapi-fallback.blueprint.json) · [Raw](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/make-google-cse-2027-replacement-serpapi-fallback.blueprint.json) |
| TikTok Ad Library Competitor Radar | [View](../../templates/n8n-tiktok-ad-library-competitor-radar.json) · [Raw](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/n8n-tiktok-ad-library-competitor-radar.json) | [View](../../templates/make-tiktok-ad-library-competitor-radar.blueprint.json) · [Raw](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/make-tiktok-ad-library-competitor-radar.blueprint.json) |
| External Shopify Store & SKU Price Monitor | [View](../../templates/n8n-shopify-store-sku-price-monitor.json) · [Raw](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/n8n-shopify-store-sku-price-monitor.json) | [View](../../templates/make-shopify-store-sku-price-monitor.blueprint.json) · [Raw](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/make-shopify-store-sku-price-monitor.blueprint.json) |
