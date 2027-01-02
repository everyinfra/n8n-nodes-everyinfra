<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/assets/d1-n8n-nodes-everyinfra-banner-1280x640-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/assets/d1-n8n-nodes-everyinfra-banner-1280x640-light.png">
    <img alt="n8n-nodes-everyinfra — Verified n8n Community Node & AI Agent Tool for 184 platforms (1,914 Data APIs) & 17 AI search tools" src="https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/assets/d1-n8n-nodes-everyinfra-banner-1280x640-light.png" width="100%">
  </picture>
</p>

# n8n-nodes-everyinfra

[![n8n Official Verified Node Partner](https://img.shields.io/badge/n8n-Verified%20Node%20Partner-EA4B71?style=flat-square&logo=n8n&logoColor=white)](https://badges.n8n.io/954ad268-fdc3-4491-8810-1a9c19dab55f)
[![npm version](https://img.shields.io/npm/v/n8n-nodes-everyinfra?style=flat-square&color=EA4B71)](https://www.npmjs.com/package/n8n-nodes-everyinfra)
[![Official Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Page_Data_to_JSON_%26_MCP-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/gnmkblkcbedikacekhcbjklafgdifknk)
[![Cloud CLI](https://img.shields.io/badge/Cloud_CLI-@everyinfra/cli-0F766E?style=flat-square)](https://github.com/everyinfra/everyinfra-cli)
[![GitMCP Docs](https://img.shields.io/badge/GitMCP-Agent_Docs-111827?style=flat-square)](https://gitmcp.io/everyinfra/n8n-nodes-everyinfra)
[![DeepWiki](https://img.shields.io/badge/DeepWiki-AI_Code_Wiki-0F172A?style=flat-square)](https://deepwiki.com/everyinfra/n8n-nodes-everyinfra)

Official [EveryInfra](https://everyinfra.com/en/docs?ref=d1-n8n-readme-b1) community node & **AI Agent Tool** for [n8n](https://n8n.io).

Collect structured public data from **184 platforms (1,914 Data APIs across 11 categories)**, extract **platform-native video transcripts**, and run **17 AI search tools** behind one API key — pay-as-you-go USD starting at **$0.56 per 1,000 requests** with per-key USD spend caps and RPM limits.

> **Fastest start (no sign-up)**: Buy a live Bearer API key from **$10 USD** with zero registration at **[everyinfra.com/en/prepaid](https://everyinfra.com/en/prepaid?ref=d1-payfirst-n8n-b1)** (or programmatically via `POST /api/v1/prepaid-keys` in **[everyinfra.com/auth.md](https://everyinfra.com/auth.md)**).

## Why EveryInfra in n8n

- **Zero-JSON Quick Platform Presets (Top 16 Platforms incl. Xiaohongshu & Pinduoduo)**: Built-in form inputs for Xiaohongshu (RedNote), **Pinduoduo (拼多多 — search, reviews, 10B subsidy_check, shop_info, trending; see [Pinduoduo API](https://everyinfra.com/en/pinduoduo-api?ref=d1-pdd-wf-b1))**, Douyin, TikTok, TikTok Shop, YouTube, Instagram, Amazon, Shopee, Alibaba 1688, Taobao, X (Twitter), Reddit, LinkedIn Jobs, Google Maps business listings, ChatGPT & Perplexity citations.
- **Platform-Native Video Transcripts (9 Platforms)**: Dedicated per-platform endpoints for `youtube/transcript`, `tiktok/transcript`, `douyin/transcript`, `bilibili/subtitles`, `twitter/video_transcript`, `reddit/post_transcript`, `facebook/post_transcript`, `linkedin/transcript`, and `youku/transcript` — from **$0.56/1K** native captions and **$2.50/1K min** long-video ASR.
- **AI Agent Tool Ready (`usableAsTool: true`)**: Plug directly into n8n's AI Agent node (n8n `1.79.0+` with `N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true`).
- **Live 184-Platform Catalog Dropdown**: Dynamically fetches all 184 platforms via `GET /api/v1/social/catalog` inside n8n.
- **Built-In Async Polling & Overnight Backoff**: Automatically polls `GET /api/v1/jobs/{job_id}` for long-running AI search / deep scraping jobs, retries transient `429/502/503/504` errors with exponential backoff (`2s -> 5s -> 12s`), and sends an `Idempotency-Key` header to prevent duplicate charges.

## Installation

1. In n8n, open **Settings -> Community Nodes -> Install**.
2. Enter `n8n-nodes-everyinfra` and confirm installation.
3. Get an instant no-signup API key from **$10 USD** at [everyinfra.com/en/prepaid](https://everyinfra.com/en/prepaid?ref=d1-payfirst-n8n-b1) (or create one in the [EveryInfra Console](https://everyinfra.com/app?ref=d1-n8n-cred-b1&ui_locales=en)).
4. In n8n, add an **EveryInfra API** credential and paste your key.

> **Using n8n Cloud without Community Nodes?** Import any of our native HTTP Request templates or connect our hosted Remote MCP server (`https://api.everyinfra.com/mcp`, docs at [everyinfra.com/en/mcp-server](https://everyinfra.com/en/mcp-server?ref=d1-n8n-sec-0102)).

## Security, Budget Guardrails & Zero-Install Read-Only Remote MCP

EveryInfra is engineered for production n8n workflows and multi-client agencies with hard USD cost controls, **pure USD billing** (from `$0.56 / 1,000` calls), and **`Failed synchronous calls are not charged`**:

- **Zero-Install Read-Only Remote HTTPS MCP (`POST https://api.everyinfra.com/mcp`):** connect n8n's MCP Client Tool directly over HTTPS with zero local daemon, zero third-party wrapper package, and zero filesystem or shell access. Exposes `10` fixed meta-tools (`9/10` annotated `readOnlyHint: true`, `10/10` annotated `destructiveHint: false`; only `everyinfra_create_ticket` creates a support ticket).
- **Per-Request Cost Ceiling (`max_cost_usd`):** pass `"max_cost_usd"` on `POST /api/v1/social` to reject any request whose estimated cost exceeds your cap pre-execution with **`HTTP 422 max_cost_exceeded`** (`$0.00` charged).
- **Per-Client Key Spend Caps & Instant Kill Switch (`spend_limit_usd`):** provision isolated per-workflow or per-client keys via `POST /api/v1/customer-keys` (`order_id`, `customer_id`, `spend_limit_usd`) and revoke immediately via `POST /api/v1/customer-keys/{key_id}/disable`. Once a key hits its cap, further calls return **`HTTP 403`** before incurring new spend.
- **24-Hour Idempotent Retries (`Idempotency-Key`):** safely retry transient `HTTP 503` timeouts (`$0.00` charged) without double billing; reusing the same `Idempotency-Key` with different parameters returns **`HTTP 409 idempotency_conflict`**.

Verify the live read-only MCP tool annotations yourself with zero auth or installs:

```bash
curl -sS https://api.everyinfra.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' \
  | python3 -c 'import sys,json; ts=json.load(sys.stdin)["result"]["tools"]; ro=sum(t["annotations"]["readOnlyHint"] for t in ts); nd=sum(not t["annotations"]["destructiveHint"] for t in ts); print(f"tools={len(ts)} readOnly={ro}/{len(ts)} nonDestructive={nd}/{len(ts)}")'
# -> tools=10 readOnly=9/10 nonDestructive=10/10
```

Example guarded sync call (`max_cost_usd` + `Idempotency-Key`) and per-client spend-capped key provisioning (see also importable Template [`#22`](./templates/22-budget-guarded-social-and-readonly-mcp.json)):

```bash
# Guarded sync call: rejected with HTTP 422 max_cost_exceeded ($0.00) if above max_cost_usd
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $EVERYINFRA_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: n8n-guard-20270102-001" \
  -d '{"platform":"google_trends","action":"interest_over_time","params":{"keywords":["ai agent workflow","mcp server"],"country":"us"},"max_cost_usd":0.02}'

# Issue an isolated per-client key ($5.00 USD hard ceiling -> HTTP 403 once reached)
curl -sS -X POST https://api.everyinfra.com/api/v1/customer-keys \
  -H "Authorization: Bearer $EVERYINFRA_MANAGEMENT_KEY" \
  -H "Content-Type: application/json" \
  -d '{"order_id":"ord-n8n-client-001","customer_id":"agency-client-a","spend_limit_usd":5.0}'
```

Explore [API Docs](https://everyinfra.com/en/docs?ref=d1-n8n-sec-0102) · [MCP Server](https://everyinfra.com/en/mcp-server?ref=d1-n8n-sec-0102) · [Pricing (USD)](https://everyinfra.com/en/pricing?ref=d1-n8n-sec-0102) · [Customer Keys](https://everyinfra.com/en/customer-keys?ref=d1-n8n-sec-0102).

## Resources & Operations

| Resource | What It Does | Pricing Reference (USD) |
|---|---|---|
| **Quick Platform Preset** | Zero-JSON forms for 17 high-demand actions across Top 15 platforms | From `$0.56 / 1K` calls |
| **Video Transcript (By Platform)** | Per-platform transcript/subtitle extraction across 9 video platforms | `$0.56 / 1K` native captions; `$2.50 / 1K min` long-video ASR |
| **Data (All 184 Platforms)** | Live platform dropdown + call any of 1,914 structured Data APIs or inspect catalog | Transparent per-capability USD pricing ([Pricing](https://everyinfra.com/en/pricing?ref=d1-n8n-price-b1)) |
| **Web Search (17 Tools)** | `web`, `deep`, `news`, `forum`, `scholar`, `shopping`, `places`, `semantic`, `crosscheck`, `read`, `map`, `crawl`, and more | Pay-as-you-go USD |
| **Account** | Check current USD balance, rate limit, and 24-hour usage | Free (`$0`) |

## Featured: Xiaohongshu (RedNote) 6 High-Demand Workflows

No login, no cookies, no local browser — **23 sync Xiaohongshu APIs** (21 endpoints at **$5.56 / 1K**, Pugongying `pgy_content_square` at **$16.00 / 1K**, video `transcript` at **$16.67 / 1K**; **failed synchronous calls are not charged**). **[Get API Key](https://everyinfra.com/app?ref=d1-xhs-app-1227)** · **[Instant Prepaid Key](https://everyinfra.com/en/prepaid?ref=d1-xhs-prepaid-1227)** · **[23 XHS APIs](https://everyinfra.com/en/xiaohongshu-api?ref=d1-xhs-api-1227)** · **[Pricing](https://everyinfra.com/en/pricing?ref=d1-xhs-price-1227)** · **[Remote MCP](https://everyinfra.com/en/mcp-server?ref=d1-xhs-mcp-1227)**.

1. **Note Search & Trend Monitoring**: `xiaohongshu / search` (`$5.56/1K`)
2. **Batch Comments Export**: `xiaohongshu / comments_batch` (`$5.56/1K`)
3. **Pugongying Creator Screening**: `xiaohongshu / pgy_content_square` (`$16.00/1K`)
4. **Brand & KOL Discovery**: `xiaohongshu / search_users` + `profile` + `user_posts` (`$5.56/1K`)
5. **Product Selection & Reviews**: `xiaohongshu / product_search` + `product_detail` + `reviews` (`$5.56/1K`)
6. **Hot Topics & Note Detail**: `xiaohongshu / trending` + `note` (`$5.56/1K`)

## High-ROI Commercial Workflows You Can Clone in 30 Seconds

Built for agencies, growth teams, and solo builders who turn live public web data into revenue (pure USD from `$0.56/1K`, instant no-signup key at [everyinfra.com/en/prepaid](https://everyinfra.com/en/prepaid?ref=d1-mm-n8n-b1)):

| Playbook | Business Outcome | Ready-to-Import Template / Preset | Underlying API Cost (USD) |
|---|---|---|---|
| **MM-01 · Lead Hunting -> CRM** | Monitor Reddit, X, Google Maps & Xiaohongshu buying intent automatically | Templates `#04`, `#10`, `#14` | `<$1` per batch (`$0.56/1K` base) |
| **MM-02 · Competitor Ad Spy Radar** | Track live `facebook/ads` creatives & TikTok Shop winners into Sheets/Slack | `Data -> Call` (`facebook/ads`, `facebook/advertiser_search`) | `$0.0009–$0.0118/call` (replaces `$100–$300/mo` tools) |
| **MM-03 · E-Commerce Review Gaps & Arbitrage** | Compare 1688 (`alibaba1688`) vs Amazon / TikTok Shop & mine 1–3 star reviews | Templates `#01`, `#07`, `#09` | From `$0.56/1K` |
| **MM-04 · 24/7 Viral Creator & Caption Monitor** | Auto-pull transcripts & engagement spikes across YouTube, TikTok, Douyin & Xiaohongshu | Templates `#02`, `#03`, `#05`, `#08`, `#12` | `$0.56/1K` native captions (`$2.50/1K min` ASR) |
| **MM-06 · 95%+ Margin AI Agency Stack** | Package recurring competitor/GEO/lead workflows for retainers with per-key spend caps | `n8n-nodes-everyinfra@0.2.12` + Templates `#11`, `#16`–`#19` | `<$20/mo` API cost per typical client |

## Bundled Workflow Templates (`templates/`)

Import directly in n8n via **Workflow -> Import from File**:

1. [`01-tiktok-shop-amazon-ecom.json`](./templates/01-tiktok-shop-amazon-ecom.json) — TikTok Shop + Amazon cross-border product research (`?ref=d1-n8n-ecom-b1`)
2. [`02-xiaohongshu-douyin-social.json`](./templates/02-xiaohongshu-douyin-social.json) — Xiaohongshu & Douyin trending notes/videos monitor (`?ref=d1-n8n-soc-b1`)
3. [`03-youtube-tiktok-video-transcript-ai.json`](./templates/03-youtube-tiktok-video-transcript-ai.json) — Platform-native YouTube / TikTok video transcript pipeline (`?ref=d1-n8n-video-b1`)
4. [`04-google-maps-leads-chatgpt-citations.json`](./templates/04-google-maps-leads-chatgpt-citations.json) — Google Maps B2B business leads + ChatGPT brand citation tracker (`?ref=d1-n8n-lead-b1`)
5. [`05-xiaohongshu-comments-batch-sentiment.json`](./templates/05-xiaohongshu-comments-batch-sentiment.json) — Xiaohongshu note search + `comments_batch` brand sentiment export ([Xiaohongshu API](https://everyinfra.com/en/xiaohongshu-api?ref=d1-xhs-api-1227))
6. [`06-xiaohongshu-pgy-creators-product-radar.json`](./templates/06-xiaohongshu-pgy-creators-product-radar.json) — Xiaohongshu Pugongying (`pgy_content_square`) creator screening + `product_search` selection radar ([Xiaohongshu API](https://everyinfra.com/en/xiaohongshu-api?ref=d1-xhs-api-1227))
7. [`07-pinduoduo-price-subsidy-monitor.json`](./templates/07-pinduoduo-price-subsidy-monitor.json) — Pinduoduo 10B Subsidy (`subsidy_check`) + competitor reviews alert ([Pinduoduo API](https://everyinfra.com/en/pinduoduo-api?ref=d1-pdd-wf-b1))

### Multi-Branch n8n Cloud-Ready HTTP Templates (Works on n8n Cloud & Self-Hosted)

8. [`08-youtube-tiktok-bilibili-video-transcript-digest.json`](./templates/08-youtube-tiktok-bilibili-video-transcript-digest.json) — Multi-platform vertical video transcripts (`youtube/transcript` + `tiktok/transcript` + `youtube/comments` -> GPT-4o-mini + Slack) ([YouTube API](https://everyinfra.com/en/youtube-api?ref=d1-n8n-video-b1))
9. [`09-amazon-tiktok-shop-1688-ecommerce-arbitrage.json`](./templates/09-amazon-tiktok-shop-1688-ecommerce-arbitrage.json) — Amazon + TikTok Shop vs 1688 wholesale margin arbitrage radar ([Amazon API](https://everyinfra.com/en/amazon-api?ref=d1-n8n-ecom-b1))
10. [`10-google-maps-linkedin-b2b-lead-enrichment.json`](./templates/10-google-maps-linkedin-b2b-lead-enrichment.json) — Google Maps local business listings + LinkedIn company enrichment + review pain-point brief ([LinkedIn API](https://everyinfra.com/en/linkedin-api?ref=d1-n8n-lead-b1))
11. [`11-ai-brand-citation-share-of-voice-monitor.json`](./templates/11-ai-brand-citation-share-of-voice-monitor.json) — Weekly ChatGPT & Perplexity AI brand citation gap monitor + live web search audit ([Docs](https://everyinfra.com/en/docs?ref=d1-n8n-geo-b1))
12. [`12-instagram-tiktok-viral-reels-competitor-tracker.json`](./templates/12-instagram-tiktok-viral-reels-competitor-tracker.json) — Instagram Reels + TikTok competitor viral outlier tracker & comment breakdown ([Instagram API](https://everyinfra.com/en/instagram-api?ref=d1-n8n-soc-b1))
13. [`13-douyin-weibo-china-trend-radar-digest.json`](./templates/13-douyin-weibo-china-trend-radar-digest.json) — Douyin + Weibo China real-time trend radar -> English commercial Slack digest ([Douyin API](https://everyinfra.com/en/douyin-api?ref=d1-n8n-cn-b1))
14. [`14-reddit-x-buyer-intent-signal-crm.json`](./templates/14-reddit-x-buyer-intent-signal-crm.json) — Reddit live discussions (`reddit/search`) + X live discussions -> technical reply brief ([Reddit API](https://everyinfra.com/en/reddit-api?ref=d1-n8n-intent-b1))
15. [`15-xiaohongshu-competitor-voc-ai-agent.json`](./templates/15-xiaohongshu-competitor-voc-ai-agent.json) — **33-Node Multi-Tool Brand VoC AI Agent** (`@n8n/n8n-nodes-langchain.agent` + OpenAI + Memory + Structured Output Parser + 3 live HTTP tools `xiaohongshu/comments`, `xiaohongshu/profile`, `reddit/search` + Slack/Email/Sheets routing) ([Xiaohongshu API](https://everyinfra.com/en/xiaohongshu-api?ref=d1-xhs-api-1227))
16. [`16-firecrawl-410-migration-rag-crawler-ai-agent.json`](./templates/16-firecrawl-410-migration-rag-crawler-ai-agent.json) — **33-Node Firecrawl v1 HTTP 410 Replacement & RAG Crawler AI Agent** (`map` + `read` + `crawl` + `web` at `$0.69/1K`, structured RAG chunks -> Slack / Email / Google Sheets Index Ledger) ([Docs](https://everyinfra.com/en/docs?ref=d1-fc410-n8n-b1))
17. [`17-global-b2b-geo-citation-competitor-audit-mcp.json`](./templates/17-global-b2b-geo-citation-competitor-audit-mcp.json) — Global B2B GEO & AI citation competitor audit pipeline ([Docs](https://everyinfra.com/en/docs?ref=d1-n8n-geo-b1))
18. [`18-google-cse-eol-dropin-search-rag-agent.json`](./templates/18-google-cse-eol-dropin-search-rag-agent.json) — Google Custom Search JSON API EOL drop-in AI search & RAG workflow ([Docs](https://everyinfra.com/en/docs?ref=d1-n8n-cse-b1))
19. [`19-twitterapi-io-410-dropin-x-intelligence-pipeline.json`](./templates/19-twitterapi-io-410-dropin-x-intelligence-pipeline.json) — X (Twitter) live competitor & sentiment intelligence workflow ([X API](https://everyinfra.com/en/twitter-api?ref=d1-n8n-x-b1))
20. [`20-competitor-social-ai-search-intelligence-builtin.json`](./templates/20-competitor-social-ai-search-intelligence-builtin.json) — **48-Node Multi-Platform Competitor Social & AI Search Intelligence (Pure Built-In Nodes)**: Dual Schedule/Webhook triggers, 4 parallel EveryInfra sources (Web, News, Xiaohongshu, Reddit/X), Sheets historical dedup + LLM cost gate, async `HTTP 202` `tool: read` polling loop, LangChain structured JSON scoring, and 3-way Slack/Gmail/Sheets routing ([Docs](https://everyinfra.com/en/docs?ref=d1-n8n-intel-b1))
21. [`21-competitor-social-ai-search-intelligence-verified-node.json`](./templates/21-competitor-social-ai-search-intelligence-verified-node.json) — **48-Node Multi-Platform Competitor Social & AI Search Intelligence (Verified EveryInfra Node)**: Same production architecture powered by 5 Verified `n8n-nodes-everyinfra` nodes ([Docs](https://everyinfra.com/en/docs?ref=d1-n8n-intel-b2))
22. [`22-budget-guarded-social-and-readonly-mcp.json`](./templates/22-budget-guarded-social-and-readonly-mcp.json) — **Budget-Guarded Social API (`max_cost_usd` `422` / `spend_limit_usd` `403` / `Idempotency-Key` `409`) & Read-Only Remote MCP (`9/10 readOnlyHint: true`) Verification** ([Docs](https://everyinfra.com/en/docs?ref=d1-n8n-sec-0102) · [MCP Server](https://everyinfra.com/en/mcp-server?ref=d1-n8n-sec-0102))

### Ready-to-Import n8n (`@0.2.12`) & Make.com Blueprints (Google CSE 2027 / TikTok Ad Library / Shopify)

One-click download & import into n8n (**Workflows -> Import from File**) or Make (**Scenarios -> More -> Import Blueprint**) — aligned with **184 platforms / 1,914 Data & SEO/GEO APIs + 17 AI search tools** (`Failed synchronous calls are not charged`):

| Use Case | Endpoint Pricing (USD) | n8n (`@0.2.12`) Workflow | Make.com Blueprint |
|---|---|---|---|
| **Google CSE 2027 Sunset + SerpApi Failover** | `$0.694/1K` (`/api/v1/search`) | [View](./templates/n8n-google-cse-2027-replacement-serpapi-fallback.json) · [Raw Download](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/n8n-google-cse-2027-replacement-serpapi-fallback.json) | [View](./templates/make-google-cse-2027-replacement-serpapi-fallback.blueprint.json) · [Raw Download](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/make-google-cse-2027-replacement-serpapi-fallback.blueprint.json) |
| **TikTok Ad Library Competitor Radar** | `$0.64/1K` (`ad_library_search`) / `$0.96/1K` (`_detail`) | [View](./templates/n8n-tiktok-ad-library-competitor-radar.json) · [Raw Download](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/n8n-tiktok-ad-library-competitor-radar.json) | [View](./templates/make-tiktok-ad-library-competitor-radar.blueprint.json) · [Raw Download](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/make-tiktok-ad-library-competitor-radar.blueprint.json) |
| **External Shopify Store & SKU Price Monitor** | `$0.67/1K` (`products` / `search` / `product_detail`) | [View](./templates/n8n-shopify-store-sku-price-monitor.json) · [Raw Download](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/n8n-shopify-store-sku-price-monitor.json) | [View](./templates/make-shopify-store-sku-price-monitor.blueprint.json) · [Raw Download](https://raw.githubusercontent.com/everyinfra/n8n-nodes-everyinfra/main/templates/make-shopify-store-sku-price-monitor.blueprint.json) |

## Free Open Datasets (Hugging Face)

Explore 70+ free public-web datasets (Parquet & CSV) on our official [EveryInfra Hugging Face Hub](https://huggingface.co/everyinfra?ref=d1-gh-datasets):

- [`retail-grocery-price-dataset`](https://huggingface.co/datasets/everyinfra/retail-grocery-price-dataset) (157.4M rows) — retail grocery pricing & inflation tracking
- [`amazon-1-4m-products-pricing-dataset`](https://huggingface.co/datasets/everyinfra/amazon-1-4m-products-pricing-dataset) (1.42M rows) — e-commerce product taxonomy & pricing intelligence
- [`xiaohongshu-notes-comments-sample-2026`](https://huggingface.co/datasets/everyinfra/xiaohongshu-notes-comments-sample-2026) (5,819 rows) — consumer sentiment & social-commerce NLP
- [`linkedin-ai-data-jobs-skills-2026`](https://huggingface.co/datasets/everyinfra/linkedin-ai-data-jobs-skills-2026) (36.6K rows) — AI hiring demand & extracted skill signals

Need fresh live data beyond static snapshots? Query 180+ platforms / 1,900+ APIs + 17 AI search tools via [EveryInfra Data APIs](https://everyinfra.com/en/market?ref=d1-gh-datasets) (pay-as-you-go USD from `$0.56/1K`; failed synchronous calls are not charged).

## Links

- Official n8n Verified Node Partner Badge: [badges.n8n.io/954ad268-fdc3-4491-8810-1a9c19dab55f](https://badges.n8n.io/954ad268-fdc3-4491-8810-1a9c19dab55f)

- API Documentation: [everyinfra.com/en/docs](https://everyinfra.com/en/docs?ref=d1-n8n-docs-b1)
- Pricing (USD): [everyinfra.com/en/pricing](https://everyinfra.com/en/pricing?ref=d1-n8n-price-b1)
- Remote MCP Server: [everyinfra.com/en/mcp-server](https://everyinfra.com/en/mcp-server?ref=d1-n8n-sec-0102)
- Console & API Keys: [everyinfra.com/app](https://everyinfra.com/app?ref=d1-n8n-sec-0102)

## Company

EveryInfra LLC · 30 N Gould St, Ste N, Sheridan, WY 82801, USA · +1 (307) 418-3419 · [Docs](https://everyinfra.com/en/docs?ref=d1-n8n-sec-0102) · [MCP Server](https://everyinfra.com/en/mcp-server?ref=d1-n8n-sec-0102) · [Pricing (USD)](https://everyinfra.com/en/pricing?ref=d1-n8n-sec-0102)
