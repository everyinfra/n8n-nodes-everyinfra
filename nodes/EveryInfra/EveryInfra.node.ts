import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError, sleep } from 'n8n-workflow';

const BASE_URL = 'https://api.everyinfra.com';
const USER_AGENT = 'n8n-nodes-everyinfra/0.2.4';
const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);
const RETRY_DELAYS_MS = [2000, 5000, 12000];
const TERMINAL_JOB_STATUSES = new Set([
	'succeeded',
	'failed',
	'cancelled',
	'canceled',
	'expired',
	'refunded',
]);

interface PresetSpec {
	id: string;
	name: string;
	description: string;
	platform: string;
	action: string;
	inputKind: 'keyword' | 'url' | 'urls' | 'product_id' | 'product_ids' | 'shop_id' | 'username' | 'category' | 'prompts';
	defaultAsync?: boolean;
}

const QUICK_PRESETS: PresetSpec[] = [
	{
		id: 'alibaba1688_search',
		name: '1688 — Search Wholesale Products',
		description: 'Search Alibaba 1688 wholesale listings by keyword',
		platform: 'alibaba1688',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'amazon_reviews',
		name: 'Amazon — Product Reviews',
		description: 'Fetch structured customer reviews for an Amazon product URL',
		platform: 'amazon',
		action: 'reviews',
		inputKind: 'url',
	},
	{
		id: 'amazon_search',
		name: 'Amazon — Search Products',
		description: 'Search Amazon product listings and prices by keyword',
		platform: 'amazon',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'chatgpt_answer',
		name: 'ChatGPT — Brand Citation Check',
		description: 'Query ChatGPT answers and citations for one or more prompts (auto-polls async job)',
		platform: 'chatgpt',
		action: 'answer',
		inputKind: 'prompts',
		defaultAsync: true,
	},
	{
		id: 'douyin_search',
		name: 'Douyin — Search Videos',
		description: 'Search public Douyin videos by keyword',
		platform: 'douyin',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'google_maps_business_listings',
		name: 'Google Maps — Business Listings',
		description: 'Collect local B2B business leads by category and city',
		platform: 'google_maps_reviews',
		action: 'business_listings',
		inputKind: 'category',
	},
	{
		id: 'instagram_profile',
		name: 'Instagram — Get Profile',
		description: 'Fetch structured public Instagram profile metrics by username',
		platform: 'instagram',
		action: 'profile',
		inputKind: 'username',
	},
	{
		id: 'linkedin_jobs',
		name: 'LinkedIn — Search Jobs',
		description: 'Search public LinkedIn job listings by keyword',
		platform: 'linkedin',
		action: 'jobs',
		inputKind: 'keyword',
	},
	{
		id: 'perplexity_answer',
		name: 'Perplexity — Brand Citation Check',
		description: 'Query Perplexity answers and citations for one or more prompts (auto-polls async job)',
		platform: 'perplexity',
		action: 'answer',
		inputKind: 'prompts',
		defaultAsync: true,
	},
	{
		id: 'pinduoduo_reviews',
		name: 'Pinduoduo — Get Product Reviews',
		description: 'Fetch Pinduoduo (拼多多) buyer reviews by product_id ($16.67/1K sync)',
		platform: 'pinduoduo',
		action: 'reviews',
		inputKind: 'product_id',
	},
	{
		id: 'pinduoduo_search',
		name: 'Pinduoduo — Search Products',
		description: 'Search Pinduoduo (拼多多) products by keyword without cookies ($5.56/1K sync)',
		platform: 'pinduoduo',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'pinduoduo_shop_products',
		name: 'Pinduoduo — Get Shop Products',
		description: 'Fetch Pinduoduo (拼多多) store product listings by shop_id ($6.00/1K sync)',
		platform: 'pinduoduo',
		action: 'shop_products',
		inputKind: 'shop_id',
	},
	{
		id: 'pinduoduo_subsidy_check',
		name: 'Pinduoduo — Check 10B Subsidy Eligibility',
		description: 'Check Pinduoduo 百亿补贴 (subsidy_check) status for product IDs ($6.00/1K sync)',
		platform: 'pinduoduo',
		action: 'subsidy_check',
		inputKind: 'product_ids',
	},
	{
		id: 'reddit_search',
		name: 'Reddit — Search Discussions',
		description: 'Search public Reddit posts and threads by keyword',
		platform: 'reddit',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'shopee_search',
		name: 'Shopee — Search Products',
		description: 'Search Shopee marketplace products by keyword',
		platform: 'shopee',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'taobao_search',
		name: 'Taobao — Search Products',
		description: 'Search Taobao product listings by keyword',
		platform: 'taobao',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'tiktok_search',
		name: 'TikTok — Search Videos',
		description: 'Search public TikTok videos by keyword',
		platform: 'tiktok',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'tiktok_shop_search',
		name: 'TikTok Shop — Search Products',
		description: 'Search TikTok Shop product listings by keyword',
		platform: 'tiktok',
		action: 'shop_search',
		inputKind: 'keyword',
	},
	{
		id: 'twitter_search',
		name: 'X (Twitter) — Search Posts',
		description: 'Search public X (Twitter) posts by keyword',
		platform: 'twitter',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'xiaohongshu_comments_batch',
		name: 'Xiaohongshu — Batch Export Note Comments',
		description: 'Batch export comments across multiple Xiaohongshu (RedNote) note URLs ($5.56/1K sync)',
		platform: 'xiaohongshu',
		action: 'comments_batch',
		inputKind: 'urls',
	},
	{
		id: 'xiaohongshu_pgy_content_square',
		name: 'Xiaohongshu — Pugongying Creator Discovery',
		description: 'Screen Xiaohongshu Pugongying (pgy_content_square) creators by keyword ($16.00/1K sync)',
		platform: 'xiaohongshu',
		action: 'pgy_content_square',
		inputKind: 'keyword',
	},
	{
		id: 'xiaohongshu_product_search',
		name: 'Xiaohongshu — Search Marketplace Products',
		description: 'Search Xiaohongshu (RedNote) shop products for e-commerce selection ($5.56/1K sync)',
		platform: 'xiaohongshu',
		action: 'product_search',
		inputKind: 'keyword',
	},
	{
		id: 'xiaohongshu_search',
		name: 'Xiaohongshu — Search Notes',
		description: 'Search public Xiaohongshu (RedNote) notes by keyword ($5.56/1K sync)',
		platform: 'xiaohongshu',
		action: 'search',
		inputKind: 'keyword',
	},
	{
		id: 'xiaohongshu_search_users',
		name: 'Xiaohongshu — Search Creators & Brands',
		description: 'Search Xiaohongshu (RedNote) creators and brand accounts by keyword ($5.56/1K sync)',
		platform: 'xiaohongshu',
		action: 'search_users',
		inputKind: 'keyword',
	},
	{
		id: 'youtube_search',
		name: 'YouTube — Search Videos',
		description: 'Search YouTube videos by keyword',
		platform: 'youtube',
		action: 'search',
		inputKind: 'keyword',
	},
];

const PRESET_BY_ID: Record<string, PresetSpec> = Object.fromEntries(
	QUICK_PRESETS.map((preset) => [preset.id, preset]),
);

const TRANSCRIPT_PLATFORMS: Array<{
	value: string;
	name: string;
	platform: string;
	action: string;
	description: string;
}> = [
	{
		value: 'bilibili_subtitles',
		name: 'Bilibili Subtitles',
		platform: 'bilibili',
		action: 'subtitles',
		description: 'Extract Bilibili video subtitles via bilibili/subtitles',
	},
	{
		value: 'douyin_transcript',
		name: 'Douyin Transcript',
		platform: 'douyin',
		action: 'transcript',
		description: 'Extract Douyin video transcript via douyin/transcript ($0.56/1K native captions)',
	},
	{
		value: 'facebook_post_transcript',
		name: 'Facebook Post Transcript',
		platform: 'facebook',
		action: 'post_transcript',
		description: 'Extract transcript from a Facebook video post via facebook/post_transcript',
	},
	{
		value: 'linkedin_transcript',
		name: 'LinkedIn Transcript',
		platform: 'linkedin',
		action: 'transcript',
		description: 'Extract transcript from a LinkedIn video post via linkedin/transcript',
	},
	{
		value: 'reddit_post_transcript',
		name: 'Reddit Post Transcript',
		platform: 'reddit',
		action: 'post_transcript',
		description: 'Extract transcript from a Reddit video post via reddit/post_transcript',
	},
	{
		value: 'tiktok_transcript',
		name: 'TikTok Transcript',
		platform: 'tiktok',
		action: 'transcript',
		description: 'Extract TikTok video transcript via tiktok/transcript ($0.56/1K native captions)',
	},
	{
		value: 'twitter_video_transcript',
		name: 'X (Twitter) Video Transcript',
		platform: 'twitter',
		action: 'video_transcript',
		description: 'Extract transcript from an X (Twitter) video post via twitter/video_transcript',
	},
	{
		value: 'youku_transcript',
		name: 'Youku Transcript',
		platform: 'youku',
		action: 'transcript',
		description: 'Extract transcript from a Youku video via youku/transcript',
	},
	{
		value: 'youtube_transcript',
		name: 'YouTube Transcript',
		platform: 'youtube',
		action: 'transcript',
		description:
			'Extract YouTube video transcript via youtube/transcript ($0.56/1K native captions; $2.50/1K min long-video ASR)',
	},
];

const TRANSCRIPT_BY_ID = Object.fromEntries(
	TRANSCRIPT_PLATFORMS.map((entry) => [entry.value, entry]),
);

const SEARCH_TOOLS = [
	['crawl', 'Crawl several pages of one site and return their text'],
	['crosscheck', 'Run one question through several retrieval chains and rank sources by agreement'],
	['deep', 'In-depth search with a text summary per result'],
	['forum', 'Search discussions written by real people'],
	['harvest', 'Structured extraction from a site (long-running)'],
	['lens', 'Reverse image search'],
	['map', 'List the URLs of a site'],
	['media', 'Find images and videos by keyword'],
	['news', 'News search'],
	['places', 'Places and local business search'],
	['read', 'Fetch the main text of a URL'],
	['scholar', 'Academic papers or patents'],
	['semantic', 'Natural-language semantic search'],
	['shopping', 'Product search and price comparison'],
	['similar', 'Find pages similar to a URL'],
	['suggest', 'Search autocomplete suggestions'],
	['web', 'General web search'],
].map(([value, description]) => ({ name: value, value, description }));

function makeIdempotencyKey(itemIndex: number): string {
	const rand = Math.random().toString(36).slice(2, 10);
	return `n8n-${Date.now().toString(36)}-${itemIndex}-${rand}`;
}

function parseJsonParameter(
	context: IExecuteFunctions,
	name: string,
	itemIndex: number,
): IDataObject {
	const raw = context.getNodeParameter(name, itemIndex, '{}') as string | IDataObject;
	if (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) return raw;
	if (!raw || (typeof raw === 'string' && raw.trim() === '')) return {};
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw as string);
	} catch {
		parsed = undefined;
	}
	if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
		throw new NodeOperationError(context.getNode(), `"${name}" must be a JSON object`, {
			itemIndex,
		});
	}
	return parsed as IDataObject;
}

function extractHttpStatus(error: unknown): number | undefined {
	if (!error || typeof error !== 'object') return undefined;
	const err = error as Record<string, unknown>;
	for (const key of ['statusCode', 'httpCode', 'status']) {
		const value = err[key];
		if (typeof value === 'number') return value;
		if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
	}
	const response = err.response as Record<string, unknown> | undefined;
	if (response && typeof response.status === 'number') return response.status;
	return undefined;
}

function isRetryableNetworkError(error: unknown): boolean {
	if (!error || typeof error !== 'object') return false;
	const err = error as Record<string, unknown>;
	const code = String(err.code ?? '').toUpperCase();
	const msg = String(err.message ?? '').toLowerCase();
	return (
		code === 'ETIMEDOUT' ||
		code === 'ECONNRESET' ||
		code === 'EAI_AGAIN' ||
		msg.includes('timeout') ||
		msg.includes('socket hang up')
	);
}

async function requestWithBackoff(
	context: IExecuteFunctions,
	options: IHttpRequestOptions,
	enableRetry: boolean,
	itemIndex: number,
): Promise<IDataObject> {
	const maxAttempts = enableRetry ? RETRY_DELAYS_MS.length + 1 : 1;
	let lastError: unknown;
	for (let attempt = 0; attempt < maxAttempts; attempt++) {
		try {
			return (await context.helpers.httpRequestWithAuthentication.call(
				context,
				'everyInfraApi',
				options,
			)) as IDataObject;
		} catch (error) {
			lastError = error;
			const status = extractHttpStatus(error);
			const retryable =
				(status !== undefined && RETRYABLE_STATUS_CODES.has(status)) ||
				isRetryableNetworkError(error);
			if (!retryable || attempt >= maxAttempts - 1) {
				throw new NodeApiError(context.getNode(), error as JsonObject, { itemIndex });
			}
			await sleep(RETRY_DELAYS_MS[attempt]);
		}
	}
	throw new NodeApiError(context.getNode(), lastError as JsonObject, { itemIndex });
}

function needsJobPolling(response: IDataObject): string | undefined {
	const jobId =
		(typeof response.job_id === 'string' && response.job_id) ||
		(typeof (response.data as IDataObject | undefined)?.job_id === 'string' &&
			((response.data as IDataObject).job_id as string));
	if (!jobId) return undefined;
	const status = String(
		response.status ?? (response.data as IDataObject | undefined)?.status ?? '',
	).toLowerCase();
	if (status && TERMINAL_JOB_STATUSES.has(status)) return undefined;
	return jobId;
}

async function pollJobUntilTerminal(
	context: IExecuteFunctions,
	jobId: string,
	pollIntervalSecs: number,
	timeoutSecs: number,
	enableRetry: boolean,
	itemIndex: number,
): Promise<IDataObject> {
	const deadline = Date.now() + Math.max(10, timeoutSecs) * 1000;
	const intervalMs = Math.max(1, pollIntervalSecs) * 1000;
	while (Date.now() < deadline) {
		await sleep(intervalMs);
		const pollOptions: IHttpRequestOptions = {
			method: 'GET',
			baseURL: BASE_URL,
			url: `/api/v1/jobs/${encodeURIComponent(jobId)}`,
			json: true,
			headers: { 'User-Agent': USER_AGENT },
		};
		const jobResp = await requestWithBackoff(context, pollOptions, enableRetry, itemIndex);
		const status = String(
			jobResp.status ?? (jobResp.data as IDataObject | undefined)?.status ?? '',
		).toLowerCase();
		if (status && TERMINAL_JOB_STATUSES.has(status)) {
			return jobResp;
		}
	}
	throw new NodeOperationError(
		context.getNode(),
		`EveryInfra async job "${jobId}" did not reach a terminal status within ${timeoutSecs}s`,
		{ itemIndex },
	);
}

function buildRequest(
	context: IExecuteFunctions,
	itemIndex: number,
): { options: IHttpRequestOptions; shouldAutoPoll: boolean } {
	const resource = context.getNodeParameter('resource', itemIndex) as string;
	const operation = context.getNodeParameter('operation', itemIndex) as string;
	const reliability = context.getNodeParameter('reliabilityOptions', itemIndex, {}) as IDataObject;
	const executionMode = String(reliability.executionMode ?? 'auto');
	const sendIdempotencyKey = reliability.sendIdempotencyKey !== false;

	const headers: IDataObject = { 'User-Agent': USER_AGENT };
	if (sendIdempotencyKey) {
		headers['Idempotency-Key'] = makeIdempotencyKey(itemIndex);
	}

	const options: IHttpRequestOptions = {
		method: 'GET',
		baseURL: BASE_URL,
		url: '',
		json: true,
		headers,
	};

	if (resource === 'preset') {
		const preset = PRESET_BY_ID[operation];
		if (!preset) {
			throw new NodeOperationError(context.getNode(), `Unknown preset "${operation}"`, {
				itemIndex,
			});
		}
		const additional = context.getNodeParameter('presetAdditionalFields', itemIndex, {}) as IDataObject;
		const params: IDataObject = {};
		if (additional.limit !== undefined && Number(additional.limit) > 0) {
			params.limit = Number(additional.limit);
		}
		if (additional.page !== undefined && Number(additional.page) > 0) {
			params.page = Number(additional.page);
		}
		if (additional.sort) {
			params.sort = String(additional.sort);
		}
		if (additional.minRating !== undefined && Number(additional.minRating) > 0) {
			params.min_rating = Number(additional.minRating);
		}
		if (additional.countryOverride) {
			params.country = String(additional.countryOverride);
		}

		if (preset.inputKind === 'keyword') {
			params.keyword = context.getNodeParameter('presetKeyword', itemIndex) as string;
		} else if (preset.inputKind === 'url') {
			params.url = context.getNodeParameter('presetUrl', itemIndex) as string;
		} else if (preset.inputKind === 'urls') {
			const urlsText = context.getNodeParameter('presetUrls', itemIndex) as string;
			params.urls = urlsText
				.split('\n')
				.map((line) => line.trim())
				.filter(Boolean);
		} else if (preset.inputKind === 'product_id') {
			params.product_id = context.getNodeParameter('presetProductId', itemIndex) as string;
		} else if (preset.inputKind === 'product_ids') {
			const idsText = context.getNodeParameter('presetProductIds', itemIndex) as string;
			params.product_ids = idsText
				.split(/[\n,]+/)
				.map((line) => line.trim())
				.filter(Boolean);
		} else if (preset.inputKind === 'shop_id') {
			params.shop_id = context.getNodeParameter('presetShopId', itemIndex) as string;
		} else if (preset.inputKind === 'username') {
			params.username = context.getNodeParameter('presetUsername', itemIndex) as string;
		} else if (preset.inputKind === 'category') {
			params.category = context.getNodeParameter('presetCategory', itemIndex) as string;
			const city = context.getNodeParameter('presetCity', itemIndex, '') as string;
			const country = context.getNodeParameter('presetCountry', itemIndex, 'us') as string;
			if (city) params.city = city;
			if (country) params.country = country;
		} else if (preset.inputKind === 'prompts') {
			const promptText = context.getNodeParameter('presetPrompt', itemIndex) as string;
			params.prompts = promptText
				.split('\n')
				.map((line) => line.trim())
				.filter(Boolean);
			const country = context.getNodeParameter('presetCountry', itemIndex, 'us') as string;
			if (country) params.country = country;
		}
		const body: IDataObject = {
			platform: preset.platform,
			action: preset.action,
			params,
		};
		if (executionMode === 'async' || (executionMode === 'auto' && preset.defaultAsync)) {
			body.mode = 'async';
		}
		options.method = 'POST';
		options.url = '/api/v1/social';
		options.body = body;
		return { options, shouldAutoPoll: executionMode !== 'sync' };
	}

	if (resource === 'transcript') {
		const spec = TRANSCRIPT_BY_ID[operation];
		if (!spec) {
			throw new NodeOperationError(
				context.getNode(),
				`Unknown video transcript platform "${operation}"`,
				{ itemIndex },
			);
		}
		const additional = context.getNodeParameter(
			'transcriptAdditionalFields',
			itemIndex,
			{},
		) as IDataObject;
		const params: IDataObject = {
			url: context.getNodeParameter('transcriptUrl', itemIndex) as string,
		};
		if (additional.language) {
			params.language = String(additional.language);
		}
		const body: IDataObject = {
			platform: spec.platform,
			action: spec.action,
			params,
		};
		if (executionMode === 'async') body.mode = 'async';
		options.method = 'POST';
		options.url = '/api/v1/social';
		options.body = body;
		return { options, shouldAutoPoll: executionMode !== 'sync' };
	}

	if (resource === 'data' && operation === 'call') {
		const platformSelection = context.getNodeParameter('platform', itemIndex) as string;
		const platform =
			platformSelection === '__custom__'
				? (context.getNodeParameter('customPlatform', itemIndex) as string)
				: platformSelection;
		const body: IDataObject = {
			platform,
			action: context.getNodeParameter('action', itemIndex) as string,
			params: parseJsonParameter(context, 'params', itemIndex),
		};
		if (executionMode === 'async') body.mode = 'async';
		options.method = 'POST';
		options.url = '/api/v1/social';
		options.body = body;
		return { options, shouldAutoPoll: executionMode !== 'sync' };
	}

	if (resource === 'data' && operation === 'catalog') {
		options.url = '/api/v1/social/catalog';
		const catalogOptions = context.getNodeParameter('catalogOptions', itemIndex, {}) as IDataObject;
		const platform = String(catalogOptions.platform ?? '').trim();
		options.qs = platform ? { platform } : { compact: 1 };
		return { options, shouldAutoPoll: false };
	}

	if (resource === 'search') {
		const tool = context.getNodeParameter('tool', itemIndex) as string;
		const additional = context.getNodeParameter(
			'searchAdditionalFields',
			itemIndex,
			{},
		) as IDataObject;
		const mergedParams: IDataObject = {};
		const urlTools = new Set(['read', 'map', 'crawl', 'lens', 'similar']);
		if (urlTools.has(tool)) {
			const targetUrl = String(context.getNodeParameter('searchUrl', itemIndex, '') ?? '').trim();
			if (targetUrl) mergedParams.url = targetUrl;
		} else if (tool === 'harvest') {
			const target = String(context.getNodeParameter('searchTarget', itemIndex, '') ?? '').trim();
			if (target) mergedParams.target = target;
		} else {
			const q = String(context.getNodeParameter('searchQuery', itemIndex, '') ?? '').trim();
			if (q) mergedParams.q = q;
		}
		if (additional.num !== undefined && Number(additional.num) > 0) {
			mergedParams.num = Number(additional.num);
		}
		if (additional.gl) mergedParams.gl = String(additional.gl).trim();
		if (additional.hl) mergedParams.hl = String(additional.hl).trim();
		if (additional.freshness) mergedParams.freshness = String(additional.freshness);
		if (additional.depth) mergedParams.depth = String(additional.depth);
		if (additional.site) mergedParams.site = String(additional.site).trim();
		if (additional.instructions) {
			mergedParams.instructions = String(additional.instructions).trim();
		}

		options.method = 'POST';
		options.url = '/api/v1/search';
		options.body = {
			tool,
			params: mergedParams,
		};
		return { options, shouldAutoPoll: executionMode !== 'sync' };
	}

	if (resource === 'account') {
		options.url = '/api/v1/account';
		return { options, shouldAutoPoll: false };
	}

	throw new NodeOperationError(
		context.getNode(),
		`Unsupported operation "${resource}: ${operation}"`,
		{ itemIndex },
	);
}

const KEYWORD_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'keyword').map((p) => p.id);
const URL_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'url').map((p) => p.id);
const URLS_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'urls').map((p) => p.id);
const PRODUCT_ID_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'product_id').map((p) => p.id);
const PRODUCT_IDS_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'product_ids').map((p) => p.id);
const SHOP_ID_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'shop_id').map((p) => p.id);
const USERNAME_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'username').map((p) => p.id);
const CATEGORY_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'category').map((p) => p.id);
const PROMPT_PRESETS = QUICK_PRESETS.filter((p) => p.inputKind === 'prompts').map((p) => p.id);

const SEARCH_URL_TOOL_VALUES = ['crawl', 'lens', 'map', 'read', 'similar'];
const SEARCH_QUERY_TOOL_VALUES = [
	'crosscheck',
	'deep',
	'forum',
	'media',
	'news',
	'places',
	'scholar',
	'semantic',
	'shopping',
	'suggest',
	'web',
];

export class EveryInfra implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'EveryInfra',
		name: 'everyInfra',
		icon: { light: 'file:everyinfra.svg', dark: 'file:everyinfra.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Use when your workflow or AI Agent needs structured public data from 176 platforms (1,784 Data APIs), 9 platform-native video transcripts, or 17 live AI search & Markdown crawl tools behind one API key.',
		defaults: {
			name: 'EveryInfra',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'everyInfraApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
						description: 'Use to inspect USD balance, rate limit and recent 24-hour usage',
					},
					{
						name: 'Data (All 176 Platforms)',
						value: 'data',
						description: 'Use when calling any of 1,784 structured Data APIs across 176 platforms with live catalog discovery',
					},
					{
						name: 'Quick Platform Preset (Zero-JSON)',
						value: 'preset',
						description: 'Use for zero-JSON forms across Top 15 high-demand social, e-commerce, B2B and AI search platforms',
					},
					{
						name: 'Video Transcript (By Platform)',
						value: 'transcript',
						description:
							'Use when extracting platform-native video transcripts or subtitles for YouTube, TikTok, Douyin, Bilibili, X, Reddit, Facebook, LinkedIn or Youku',
					},
					{
						name: 'Web Search & Markdown Crawl (17 Tools)',
						value: 'search',
						description: 'Use for live web search, news, scholar, forum, shopping, places, URL-to-Markdown read, site map/crawl or crosscheck',
					},
				],
				default: 'preset',
			},
			{
				displayName: 'Preset Action',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['preset'] } },
				options: QUICK_PRESETS.map((p) => ({
					name: p.name,
					value: p.id,
					description: p.description,
					action: p.name,
				})),
				default: 'xiaohongshu_search',
			},
			{
				displayName: 'Video Platform',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['transcript'] } },
				options: TRANSCRIPT_PLATFORMS.map((p) => ({
					name: p.name,
					value: p.value,
					description: p.description,
					action: `Extract ${p.name}`,
				})),
				default: 'youtube_transcript',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['data'] } },
				options: [
					{
						name: 'Call Capability',
						value: 'call',
						description: 'Call any of 1,784 platform capabilities across 176 platforms',
						action: 'Call a data capability',
					},
					{
						name: 'List Capabilities',
						value: 'catalog',
						description: 'List platforms, actions, required parameters and USD prices',
						action: 'List data capabilities',
					},
				],
				default: 'call',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['search'] } },
				options: [
					{
						name: 'Run Tool',
						value: 'search',
						description: 'Run one of 17 web search and page-retrieval tools',
						action: 'Run a web search tool',
					},
				],
				default: 'search',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				options: [
					{
						name: 'Get Balance & Usage',
						value: 'get',
						description: 'Get the USD balance, rate limit and last 24 hours of usage',
						action: 'Get account balance and usage',
					},
				],
				default: 'get',
			},
			// --- Preset inputs ---
			{
				displayName: 'Keyword',
				name: 'presetKeyword',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'wireless earbuds',
				description: 'Search keyword for the selected platform preset',
				displayOptions: { show: { resource: ['preset'], operation: KEYWORD_PRESETS } },
			},
			{
				displayName: 'Target URL',
				name: 'presetUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://www.amazon.com/dp/B09XS7JWHH',
				description: 'Full product or post URL for the selected platform preset',
				displayOptions: { show: { resource: ['preset'], operation: URL_PRESETS } },
			},
			{
				displayName: 'Product ID',
				name: 'presetProductId',
				type: 'string',
				required: true,
				default: '',
				placeholder: '684521903412',
				description: 'Platform product ID for review lookup',
				displayOptions: { show: { resource: ['preset'], operation: PRODUCT_ID_PRESETS } },
			},
			{
				displayName: 'Shop ID',
				name: 'presetShopId',
				type: 'string',
				required: true,
				default: '',
				placeholder: '204819203',
				description: 'Platform shop ID for store product listings',
				displayOptions: { show: { resource: ['preset'], operation: SHOP_ID_PRESETS } },
			},
			{
				displayName: 'Product IDs (One Per Line or Comma-Separated)',
				name: 'presetProductIds',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				placeholder: '684521903412\n684521903413',
				description: 'One or more product IDs for batch subsidy check',
				displayOptions: { show: { resource: ['preset'], operation: PRODUCT_IDS_PRESETS } },
			},
			{
				displayName: 'Note URLs (One Per Line)',
				name: 'presetUrls',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				placeholder: 'https://www.xiaohongshu.com/explore/...\nhttps://www.xiaohongshu.com/explore/...',
				description: 'Multiple public Xiaohongshu note URLs (one per line) for comments_batch export',
				displayOptions: { show: { resource: ['preset'], operation: URLS_PRESETS } },
			},
			{
				displayName: 'Username',
				name: 'presetUsername',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'openai',
				description: 'Public handle or username without @',
				displayOptions: { show: { resource: ['preset'], operation: USERNAME_PRESETS } },
			},
			{
				displayName: 'Business Category',
				name: 'presetCategory',
				type: 'string',
				required: true,
				default: 'coffee_shop',
				placeholder: 'coffee_shop',
				description: 'Local business category for Google Maps business listings',
				displayOptions: { show: { resource: ['preset'], operation: CATEGORY_PRESETS } },
			},
			{
				displayName: 'City',
				name: 'presetCity',
				type: 'string',
				required: true,
				default: 'Seattle',
				placeholder: 'Seattle',
				description: 'Target city for local business listings',
				displayOptions: { show: { resource: ['preset'], operation: CATEGORY_PRESETS } },
			},
			{
				displayName: 'Prompts (One Per Line)',
				name: 'presetPrompt',
				type: 'string',
				typeOptions: { rows: 3 },
				required: true,
				default: 'best web scraping API',
				description: 'One or more prompts (newline-separated) to check brand citations',
				displayOptions: { show: { resource: ['preset'], operation: PROMPT_PRESETS } },
			},
			{
				displayName: 'Country Code',
				name: 'presetCountry',
				type: 'string',
				required: true,
				default: 'us',
				placeholder: 'us',
				description: 'Two-letter ISO country code (for example us, gb, sg, jp)',
				displayOptions: {
					show: { resource: ['preset'], operation: [...CATEGORY_PRESETS, ...PROMPT_PRESETS] },
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'presetAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['preset'] } },
				options: [
					{
						displayName: 'Country Code Override',
						name: 'countryOverride',
						type: 'string',
						default: '',
						placeholder: 'US',
						description: 'Optional country filter supported by the target platform (for example US, SG, JP)',
					},
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
						},
						default: 50,
						description: 'Max number of results to return',
					},
					{
						displayName: 'Minimum Rating',
						name: 'minRating',
						type: 'number',
						default: 0,
						description: 'Optional minimum star rating filter (for example 4.5 on Google Maps)',
					},
					{
						displayName: 'Page',
						name: 'page',
						type: 'number',
						default: 1,
						description: 'Optional result page index',
					},
					{
						displayName: 'Sort Order',
						name: 'sort',
						type: 'string',
						default: '',
						placeholder: 'relevance',
						description: 'Optional sort key supported by the target platform',
					},
				],
			},
			// --- Video transcript inputs ---
			{
				displayName: 'Video or Post URL',
				name: 'transcriptUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
				description:
					'Full public video or post URL for the selected platform ($0.56/1K native captions; $2.50/1K min long-video ASR)',
				displayOptions: { show: { resource: ['transcript'] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'transcriptAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['transcript'] } },
				options: [
					{
						displayName: 'Language',
						name: 'language',
						type: 'string',
						default: '',
						placeholder: 'en',
						description: 'Optional preferred caption language code (for example en, zh-CN, ja)',
					},
				],
			},
			// --- Generic Data (All 176 Platforms) inputs ---
			{
				displayName: 'Platform Name or ID',
				name: 'platform',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getPlatforms',
				},
				required: true,
				default: '',
				description:
					'Choose from the live catalog of 176 platforms, or select Custom Platform ID to enter one manually. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				displayOptions: { show: { resource: ['data'], operation: ['call'] } },
			},
			{
				displayName: 'Custom Platform ID',
				name: 'customPlatform',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'xiaohongshu',
				description:
					'Exact platform ID from the EveryInfra catalog, for example tiktok, amazon, google_maps_reviews or xiaohongshu',
				displayOptions: {
					show: { resource: ['data'], operation: ['call'], platform: ['__custom__'] },
				},
			},
			{
				displayName: 'Action',
				name: 'action',
				type: 'string',
				required: true,
				default: 'search',
				placeholder: 'search',
				description: 'Action ID on that platform, for example search, comments, profile or transcript',
				displayOptions: { show: { resource: ['data'], operation: ['call'] } },
			},
			{
				displayName: 'Parameters (JSON)',
				name: 'params',
				type: 'json',
				required: true,
				default: '{\n  "keyword": "AI tools",\n  "limit": 20\n}',
				description:
					'Parameters of the capability. Unknown parameters are rejected with an error listing the accepted keys.',
				displayOptions: { show: { resource: ['data'], operation: ['call'] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'catalogOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['data'], operation: ['catalog'] } },
				options: [
					{
						displayName: 'Platform Filter',
						name: 'platform',
						type: 'string',
						default: '',
						placeholder: 'tiktok',
						description:
							'Leave empty to list all 176 platforms; set a platform ID to inspect its actions, parameters and USD prices',
					},
				],
			},
			// --- Search inputs (flat zero-JSON required fields + typed Additional Fields) ---
			{
				displayName: 'Tool',
				name: 'tool',
				type: 'options',
				required: true,
				options: SEARCH_TOOLS,
				default: 'web',
				displayOptions: { show: { resource: ['search'] } },
			},
			{
				displayName: 'Query',
				name: 'searchQuery',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'best web scraping API',
				description:
					'Flat search query string (maps to q for web, deep, news, forum, scholar, shopping, places, semantic, media, suggest, or crosscheck)',
				displayOptions: { show: { resource: ['search'], tool: SEARCH_QUERY_TOOL_VALUES } },
			},
			{
				displayName: 'Target URL',
				name: 'searchUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://everyinfra.com/en/docs',
				description:
					'Flat target webpage or site URL (maps to URL for read, map, crawl, lens, or similar)',
				displayOptions: { show: { resource: ['search'], tool: SEARCH_URL_TOOL_VALUES } },
			},
			{
				displayName: 'Target',
				name: 'searchTarget',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com',
				description: 'Flat target URL or domain for harvest',
				displayOptions: { show: { resource: ['search'], tool: ['harvest'] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'searchAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['search'] } },
				options: [
					{
						displayName: 'Country Code (GL)',
						name: 'gl',
						type: 'string',
						default: '',
						placeholder: 'us',
						description: 'Optional two-letter ISO country code for localized search results',
					},
					{
						displayName: 'Crawl Instructions',
						name: 'instructions',
						type: 'string',
						default: '',
						placeholder: 'Extract pricing tiers and feature limits',
						description: 'Optional natural-language focus instructions for crawl or deep research tools',
					},
					{
						displayName: 'Freshness',
						name: 'freshness',
						type: 'options',
						default: '',
						description: 'Optional recency filter for web or news search',
						options: [
							{ name: 'Any', value: '' },
							{ name: 'Day', value: 'day' },
							{ name: 'Month', value: 'month' },
							{ name: 'Week', value: 'week' },
							{ name: 'Year', value: 'year' },
						],
					},
					{
						displayName: 'Language (HL)',
						name: 'hl',
						type: 'string',
						default: '',
						placeholder: 'en',
						description: 'Optional interface/results language code (for example en, ja, es)',
					},
					{
						displayName: 'Restrict to Site/Domain',
						name: 'site',
						type: 'string',
						default: '',
						placeholder: 'docs.n8n.io',
						description: 'Optional domain filter to restrict search results to a single site',
					},
					{
						displayName: 'Result Limit',
						name: 'num',
						type: 'number',
						typeOptions: {
							minValue: 1,
						},
						default: 10,
						description: 'Optional max results or pages to return (maps to num)',
					},
					{
						displayName: 'Search Depth',
						name: 'depth',
						type: 'options',
						default: '',
						description: 'Optional depth level for deep or crawl tools',
						options: [
							{ name: 'Any', value: '' },
							{ name: 'Deep', value: 'deep' },
							{ name: 'Standard', value: 'standard' },
						],
					},
				],
			},
			// --- Reliability, Async Polling & Overnight Backoff ---
			{
				displayName: 'Reliability & Async Options',
				name: 'reliabilityOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { resource: ['preset', 'transcript', 'data', 'search'] } },
				options: [
					{
						displayName: 'Async Timeout (Seconds)',
						name: 'timeoutSecs',
						type: 'number',
						default: 240,
						description: 'Maximum total seconds to wait for an async job to finish',
					},
					{
						displayName: 'Auto-Retry on 429/502/503/504',
						name: 'enableRetry',
						type: 'boolean',
						default: true,
						description:
							'Whether to retry up to 3 times with exponential backoff (2s, 5s, 12s) on transient errors or timeouts',
					},
					{
						displayName: 'Execution Mode',
						name: 'executionMode',
						type: 'options',
						options: [
							{
								name: 'Auto (Poll Async Jobs Automatically)',
								value: 'auto',
								description: 'Automatically polls GET /api/v1/jobs/{job_id} when an async job is returned',
							},
							{
								name: 'Force Async & Poll',
								value: 'async',
								description: 'Request async mode and poll until terminal status',
							},
							{
								name: 'Sync Only (Return Raw Response)',
								value: 'sync',
								description: 'Return the initial response immediately without polling',
							},
						],
						default: 'auto',
					},
					{
						displayName: 'Poll Interval (Seconds)',
						name: 'pollIntervalSecs',
						type: 'number',
						default: 3,
						description: 'Delay between GET /api/v1/jobs/{job_id} polling requests',
					},
					{
						displayName: 'Send Idempotency-Key Header',
						name: 'sendIdempotencyKey',
						type: 'boolean',
						default: true,
						description:
							'Whether to attach a unique Idempotency-Key header per item to prevent double charges on retry',
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getPlatforms(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				try {
					const response = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'everyInfraApi',
						{
							method: 'GET',
							baseURL: BASE_URL,
							url: '/api/v1/social/catalog',
							qs: { compact: 1 },
							json: true,
							headers: { 'User-Agent': USER_AGENT },
						},
					)) as IDataObject;
					const rawPlatforms = Array.isArray(response.platforms)
						? (response.platforms as string[])
						: [];
					const options: INodePropertyOptions[] = rawPlatforms.sort().map((id) => ({
						name: id,
						value: id,
					}));
					options.unshift({
						name: 'Custom Platform ID...',
						value: '__custom__',
					});
					return options;
				} catch {
					return [{ name: 'Custom Platform ID...', value: '__custom__' }];
				}
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			const reliability = this.getNodeParameter('reliabilityOptions', itemIndex, {}) as IDataObject;
			const enableRetry = reliability.enableRetry !== false;
			const pollIntervalSecs = Number(reliability.pollIntervalSecs ?? 3);
			const timeoutSecs = Number(reliability.timeoutSecs ?? 240);

			const { options, shouldAutoPoll } = buildRequest(this, itemIndex);
			try {
				let response = await requestWithBackoff(this, options, enableRetry, itemIndex);
				if (shouldAutoPoll) {
					const pendingJobId = needsJobPolling(response);
					if (pendingJobId) {
						response = await pollJobUntilTerminal(
							this,
							pendingJobId,
							pollIntervalSecs,
							timeoutSecs,
							enableRetry,
							itemIndex,
						);
					}
				}
				returnData.push({ json: response, pairedItem: { item: itemIndex } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: itemIndex },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex });
			}
		}

		return [returnData];
	}
}
