import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import {
	CACHE_VERSION,
	NEGATIVE_CACHE_TTL_MS,
	buildSearchQueries,
	cleanTrackTitle,
	decideSubtype,
	evaluateNeteaseLyric,
	resolveNeteaseTrack,
	scoreCandidate,
	shouldReprobeCache,
	stripAllSubtitles,
} from "../src/function/externalLyrics.mjs";
import { patchBatchedExtensionResponse, patchTrackHasLyrics } from "../src/function/patchExtendedMetadata.mjs";

const BUNDLE_PATH = new URL("../js/request.bundle.js", import.meta.url);
const EXTENDED_META_SCRIPT_PATH = new URL("../js/extended-metadata.response.js", import.meta.url);
const PLUGIN_PATH = new URL("../DualSubs.Spotify.plugin", import.meta.url);

function makeLrcLines(prefix, count, withTlyric = false) {
	const lrc = [
		"[00:00.000] 作词 : Test Writer",
		"[00:01.000] 作曲 : Test Composer",
	];
	const tlyric = [];
	for (let i = 0; i < count; i++) {
		const sec = String(10 + i * 3).padStart(2, "0");
		lrc.push(`[00:${sec}.100] ${prefix} line ${i + 1}`);
		if (withTlyric) {
			tlyric.push(`[00:${sec}.100] 中文翻译第${i + 1}行`);
		}
	}
	return {
		code: 200,
		lrc: { lyric: lrc.join("\n") },
		tlyric: withTlyric ? { lyric: tlyric.join("\n") } : undefined,
	};
}

function makeEmbedHtml(entity) {
	const payload = JSON.stringify({
		props: { pageProps: { state: { data: { entity } } } },
	});
	return `<!doctype html><html><body><script id="__NEXT_DATA__" type="application/json">${payload}</script></body></html>`;
}

async function runBundleInLoon({
	url = "https://spclient.wg.spotify.com/color-lyrics/v2/track/7hMIWTHYN3EI7pX2Rp7Mrr?format=json&market=from_token",
	headers = { Host: "spclient.wg.spotify.com", ":authority": "spclient.wg.spotify.com", Authorization: "Bearer tok" },
	argument = { Types: ["Translate", "External"], Languages: ["AUTO", "ZH"], LrcVendor: "NeteaseMusic", Storage: "PersistentStore", LogLevel: "OFF" },
	initialStore = {},
	httpHandler,
}) {
	const source = await readFile(BUNDLE_PATH, "utf8");
	const store = new Map(Object.entries(initialStore));
	const errors = [];
	const reqObj = { method: "GET", url, headers: { ...headers } };

	const result = await new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(new Error("Bundle execution timed out")), 5000);
		vm.runInNewContext(source, {
			URL,
			setTimeout,
			clearTimeout,
			console: {
				log() {},
				info() {},
				debug() {},
				warn() {},
				error: (...args) => errors.push(args),
			},
			$loon: "Loon test",
			$script: { startTime: Date.now() },
			$argument: argument,
			$persistentStore: {
				read: key => (store.has(key) ? store.get(key) : null),
				write: (val, key) => {
					store.set(key, val);
					return true;
				},
			},
			$httpClient: {
				get: (req, cb) => {
					Promise.resolve()
						.then(() => httpHandler(req))
						.then(
							res => cb(null, { status: res.status ?? 200, headers: res.headers ?? {} }, res.body ?? ""),
							err => cb(err, null, null),
						);
				},
				post: (req, cb) => {
					Promise.resolve()
						.then(() => httpHandler(req))
						.then(
							res => cb(null, { status: res.status ?? 200, headers: res.headers ?? {} }, res.body ?? ""),
							err => cb(err, null, null),
						);
				},
			},
			$request: reqObj,
			$done: out => {
				clearTimeout(timer);
				resolve(out);
			},
		});
	});

	assert.deepEqual(errors, []);
	const dualSubsRaw = store.get("DualSubs");
	const dualSubs = dualSubsRaw ? JSON.parse(dualSubsRaw) : {};
	const tracksArr = dualSubs?.Spotify?.Caches?.Metadatas?.Tracks
		? JSON.parse(dualSubs.Spotify.Caches.Metadatas.Tracks)
		: [];
	return {
		result,
		store,
		tracksMap: new Map(tracksArr),
	};
}

test("cleanTrackTitle, stripAllSubtitles, and buildSearchQueries normalize decorative symbols and editions", () => {
	assert.equal(cleanTrackTitle("Misplace ★"), "Misplace");
	assert.equal(cleanTrackTitle("luther (with sza)"), "luther");
	assert.equal(cleanTrackTitle("Starboy (feat. Daft Punk)"), "Starboy");
	assert.equal(cleanTrackTitle("Bohemian Rhapsody - Remastered 2011"), "Bohemian Rhapsody");
	assert.equal(cleanTrackTitle("Major Tom (Völlig losgelöst)"), "Major Tom (Völlig losgelöst)");
	assert.equal(stripAllSubtitles("Major Tom (Völlig losgelöst)"), "Major Tom");
	assert.equal(cleanTrackTitle("♡"), "♡");

	assert.deepEqual(buildSearchQueries({ track: "Misplace ★", artists: ["Jane Remover"] }), [
		"Misplace Jane Remover",
		"Misplace ★ Jane Remover",
		"Misplace",
	]);
	assert.deepEqual(buildSearchQueries({ track: "Major Tom (Völlig losgelöst)", artists: ["Peter Schilling"] }), [
		"Major Tom (Völlig losgelöst) Peter Schilling",
		"Major Tom Peter Schilling",
		"Major Tom",
	]);
	assert.deepEqual(buildSearchQueries({ track: "♡", artists: ["Jane Remover"] }), ["♡ Jane Remover"]);
});

test("scoreCandidate prefers exact duration, rejects covers/tributes, and handles CJK/alias matches", () => {
	const misplaceTarget = { track: "Misplace ★", artists: ["Jane Remover"], duration: 246346 };
	const exactMisplace = scoreCandidate(
		{ id: 3460838038, name: "Misplace ★", artists: ["Jane Remover"], album: "Misplace", duration: 246346 },
		misplaceTarget,
	);
	const altMisplace = scoreCandidate(
		{ id: 3460838827, name: "misplace", artists: ["Jane Remover"], album: "Misplace", duration: 233783 },
		misplaceTarget,
	);
	assert.ok(exactMisplace > altMisplace, `expected ${exactMisplace} > ${altMisplace}`);

	const lutherTarget = { track: "luther (with sza)", artists: ["Kendrick Lamar", "SZA"], duration: 177598 };
	const wrongTribute = scoreCandidate(
		{ id: 537123078, name: "All The Stars (Instrumental Tribute to Kendrick Lamar with SZA)", artists: ["Krazed Platinum"], album: "", duration: 230275 },
		lutherTarget,
	);
	assert.equal(wrongTribute, -100);

	const mashupPenalty = scoreCandidate(
		{ id: 3389383418, name: "Starboy (feat. Daft Punk) / leavemealone [Mixed]", artists: ["The Weeknd", "Daft Punk"], album: "Mix", duration: 433005 },
		{ track: "Starboy (feat. Daft Punk)", artists: ["The Weeknd", "Daft Punk"], duration: 230453 },
	);
	const realStarboy = scoreCandidate(
		{ id: 431610014, name: "Starboy", artists: ["The Weeknd", "Daft Punk"], album: "Starboy", duration: 230453 },
		{ track: "Starboy (feat. Daft Punk)", artists: ["The Weeknd", "Daft Punk"], duration: 230453 },
	);
	assert.ok(realStarboy > mashupPenalty && mashupPenalty < 30, `real=${realStarboy}, mashup=${mashupPenalty}`);

	const coverScore = scoreCandidate(
		{ id: 1, name: "Creep (Cover)", artists: ["Other"], album: "", duration: 238000 },
		{ track: "Creep", artists: ["Radiohead"], duration: 238640 },
	);
	assert.ok(coverScore < 30, `coverScore should be rejected (<30), got ${coverScore}`);

	const liveScore = scoreCandidate(
		{ id: 2, name: "Creep (Live)", artists: ["Radiohead"], album: "", duration: 238640 },
		{ track: "Creep", artists: ["Radiohead"], duration: 238640 },
	);
	const studioScore = scoreCandidate(
		{ id: 3, name: "Creep", artists: ["Radiohead"], album: "Pablo Honey", duration: 238640 },
		{ track: "Creep", artists: ["Radiohead"], duration: 238640 },
	);
	assert.ok(studioScore > liveScore);

	const lemonCrossScript = scoreCandidate(
		{ id: 536622304, name: "Lemon", artists: ["米津玄師"], album: "Lemon", duration: 256000 },
		{ track: "Lemon", artists: ["Kenshi Yonezu"], duration: 256000 },
	);
	assert.ok(lemonCrossScript >= 80, `lemonCrossScript=${lemonCrossScript}`);

	const easonCrossScript = scoreCandidate(
		{ id: 66842, name: "十年", artists: ["陈奕迅"], album: "黑白灰", duration: 205423 },
		{ track: "十年", artists: ["Eason Chan"], duration: 205423 },
	);
	assert.ok(easonCrossScript >= 80, `easonCrossScript=${easonCrossScript}`);

	const aliasMatch = scoreCandidate(
		{ id: 99, name: "Tomorrow", artists: ["Artist"], alias: ["Morgen"], album: "", duration: 200000 },
		{ track: "Morgen", artists: ["Artist"], duration: 200000 },
	);
	assert.ok(aliasMatch >= 90, `aliasMatch=${aliasMatch}`);
});

test("evaluateNeteaseLyric classifies Tier 2, Tier 1, and Tier 0 accurately", () => {
	// Tier 2: English + tlyric
	const misplaceEval = evaluateNeteaseLyric(makeLrcLines("So this is where I go", 12, true), "ZH");
	assert.equal(misplaceEval.tier, 2);

	// Tier 2: German + tlyric
	const majorTomEval = evaluateNeteaseLyric(
		{
			code: 200,
			lrc: {
				lyric: [
					"[00:00.000] 作词 : Peter Schilling",
					"[00:10.000] Gründlich durchgecheckt steht sie da",
					"[00:14.000] Und wartet auf den Start alles klar",
					"[00:18.000] Experten streiten sich um ein paar Daten",
					"[00:22.000] Die Crew hat dann noch ein paar Fragen",
				].join("\n"),
			},
			tlyric: {
				lyric: [
					"[00:10.000] 经过彻底检查它矗立在那里",
					"[00:14.000] 等待着发射一切就绪",
					"[00:18.000] 专家们还在争论几项数据",
					"[00:22.000] 机组人员也还有几个问题",
				].join("\n"),
			},
		},
		"ZH",
	);
	assert.equal(majorTomEval.tier, 2);

	// Tier 2: Already Chinese, no tlyric
	const chineseSong = evaluateNeteaseLyric(
		{
			code: 200,
			lrc: {
				lyric: [
					"[00:00.000] 作词 : 林夕",
					"[00:15.000] 如果那两个字没有颤抖",
					"[00:19.000] 我不会发现我难受",
					"[00:23.000] 怎么说出口 也不过是分手",
					"[00:28.000] 如果对于明天没有要求",
				].join("\n"),
			},
		},
		"ZH",
	);
	assert.equal(chineseSong.tier, 2);
	assert.equal(chineseSong.isAlreadyTarget, true);

	// Japanese with Kanji + Kana and NO tlyric must be Tier 1 (not misclassified as Chinese!)
	const japaneseNoTrans = evaluateNeteaseLyric(
		{
			code: 200,
			lrc: {
				lyric: [
					"[00:10.000] 夢ならばどれほどよかったでしょう",
					"[00:15.000] 未だにあなたのことを夢にみる",
					"[00:20.000] 忘れた物を取りに帰るように",
					"[00:25.000] 古びた思い出の埃を払う",
				].join("\n"),
			},
		},
		"ZH",
	);
	assert.equal(japaneseNoTrans.tier, 1);
	assert.equal(japaneseNoTrans.isAlreadyTarget, false);

	// Japanese with Kana + tlyric is Tier 2
	const japaneseWithTrans = evaluateNeteaseLyric(
		{
			code: 200,
			lrc: {
				lyric: [
					"[00:10.000] 夢ならばどれほどよかったでしょう",
					"[00:15.000] 未だにあなたのことを夢にみる",
					"[00:20.000] 忘れた物を取りに帰るように",
					"[00:25.000] 古びた思い出の埃を払う",
				].join("\n"),
			},
			tlyric: {
				lyric: [
					"[00:10.000] 如果这一切都是梦境该有多好",
					"[00:15.000] 至今依然在梦中见到你的身影",
					"[00:20.000] 仿佛回去取回遗忘之物般",
					"[00:25.000] 拂去陈旧回忆上的尘埃",
				].join("\n"),
			},
		},
		"ZH",
	);
	assert.equal(japaneseWithTrans.tier, 2);

	// Tier 1: German synced without translation
	const einKompliment = evaluateNeteaseLyric(
		{
			code: 200,
			lrc: {
				lyric: [
					"[00:00.000] 作词 : Peter S. Brugger",
					"[00:37.060] Wenn man so will",
					"[00:38.960] Bist du das Ziel einer langen Reise",
					"[00:42.000] Die Perfektion der besten Art und Weise",
					"[00:45.000] In stille Wasser fällt ein Stein",
				].join("\n"),
			},
		},
		"ZH",
	);
	assert.equal(einKompliment.tier, 1);

	// Tier 1: Lila Wolken with 1-line ytlrc shadowing full tlyric
	const lilaWolken = evaluateNeteaseLyric(
		{
			code: 200,
			lrc: makeLrcLines("30 Grad ich kuehl mein Kopf", 12, false).lrc,
			ytlrc: { lyric: "[02:21.260] 让我们等待" },
			tlyric: makeLrcLines("30 Grad", 12, true).tlyric,
		},
		"ZH",
	);
	assert.equal(lilaWolken.tier, 1);
	assert.equal(lilaWolken.transCount, 1);

	// Tier 0: credit-only with [00:00.00-1]
	assert.equal(
		evaluateNeteaseLyric({
			code: 200,
			lrc: { lyric: "[00:00.00-1] 作词 : Farin Urlaub\n[00:00.00-1] 作曲 : Farin Urlaub" },
		}).tier,
		0,
	);

	// Tier 0: 5-line credit-only with normal timestamps (Schüttel deinen Speck)
	assert.equal(
		evaluateNeteaseLyric({
			code: 200,
			lrc: {
				lyric: [
					"[00:00.000] 作词 : Peter Fox",
					"[00:00.500] 作曲 : Peter Fox",
					"[00:01.000] 制作人 : Monk/Peter Fox",
					"[00:02.000] 人声 : Peter Fox",
					"[00:03.000] 混音师 : Olsen Olic",
				].join("\n"),
			},
		}).tier,
		0,
	);

	// Tier 0: pure music
	assert.equal(
		evaluateNeteaseLyric({
			code: 200,
			lrc: { lyric: "[00:00.000] 纯音乐，请欣赏" },
		}).tier,
		0,
	);

	// Tier 0: unsynced lines without timestamps (Männer / Cello)
	assert.equal(
		evaluateNeteaseLyric({
			code: 200,
			lrc: {
				lyric: "männer nehmen in den arm\nmänner geben geborgenheit\nmänner weinen heimlich\nmänner brauchen viel zärtlichkeit",
			},
		}).tier,
		0,
	);

	// Tier 0: nolyric
	assert.equal(evaluateNeteaseLyric({ code: 200, nolyric: true, lrc: { lyric: "" } }).tier, 0);

	// Tier 0 + networkError: API -460
	const errEval = evaluateNeteaseLyric({ code: -460, msg: "Cheating" });
	assert.equal(errEval.tier, 0);
	assert.equal(errEval.networkError, true);
});

test("decideSubtype covers full External/Translate/QQMusic routing matrix", () => {
	const combos = [
		{ types: ["Translate", "External"], externalTier: 2, isOfficial200: true, expected: "External" },
		{ types: ["Translate", "External"], externalTier: 2, isOfficial200: false, expected: "External" },
		{ types: ["Translate", "External"], externalTier: 1, isOfficial200: true, expected: "Translate" },
		{ types: ["Translate", "External"], externalTier: 1, isOfficial200: false, expected: "External" },
		{ types: ["Translate", "External"], externalTier: 0, isOfficial200: true, expected: "Translate" },
		{ types: ["Translate", "External"], externalTier: 0, isOfficial200: false, expected: null },
		{ types: ["External"], externalTier: 2, isOfficial200: false, expected: "External" },
		{ types: ["External"], externalTier: 1, isOfficial200: true, expected: "External" },
		{ types: ["External"], externalTier: 0, isOfficial200: false, expected: null },
		{ types: ["Translate"], externalTier: 2, isOfficial200: true, expected: "Translate" },
		{ types: ["Translate"], externalTier: 2, isOfficial200: false, expected: null },
		{ types: ["Translate", "External"], lrcVendor: "QQMusic", externalTier: 0, isOfficial200: true, expected: "Translate" },
		{ types: ["Translate", "External"], lrcVendor: "QQMusic", externalTier: 0, isOfficial200: false, expected: "External" },
	];
	for (const c of combos) {
		assert.equal(decideSubtype(c), c.expected, JSON.stringify(c));
	}

	assert.equal(shouldReprobeCache(undefined, "ZH", 1000), true);
	assert.equal(shouldReprobeCache({ v: 1, checkedLang: "ZH", externalTier: 0, checkedAt: 1000 }, "ZH", 1000), true);
	assert.equal(shouldReprobeCache({ v: CACHE_VERSION, checkedLang: "EN", externalTier: 2, NeteaseMusic: { id: 1 } }, "ZH", 1000), true);
	assert.equal(shouldReprobeCache({ v: CACHE_VERSION, checkedLang: "ZH", externalTier: 0, checkedAt: 1000 }, "ZH", 2000), false);
	assert.equal(
		shouldReprobeCache({ v: CACHE_VERSION, checkedLang: "ZH", externalTier: 0, checkedAt: 1000 }, "ZH", 1000 + NEGATIVE_CACHE_TTL_MS),
		true,
	);
	assert.equal(shouldReprobeCache({ v: CACHE_VERSION, checkedLang: "ZH", externalTier: 2 }, "ZH", 1000), true);
	assert.equal(shouldReprobeCache({ v: CACHE_VERSION, checkedLang: "ZH", externalTier: 2, NeteaseMusic: { id: 1 } }, "ZH", 1000), false);
});

test("Loon VM: Misplace ★ resolves Embed + Netease Tier 2, caches v2, sets subtype=External without mutating headers", async () => {
	const { result, tracksMap } = await runBundleInLoon({
		httpHandler: req => {
			if (req.url.includes("color-lyrics/v2/track/")) return { status: 404, body: "" };
			if (req.url.includes("open.spotify.com/embed/track/7hMIWTHYN3EI7pX2Rp7Mrr")) {
				return {
					status: 200,
					body: makeEmbedHtml({
						name: "Misplace ★",
						artists: [{ name: "Jane Remover" }],
						duration: 246346,
					}),
				};
			}
			if (req.url.includes("music.163.com/api/cloudsearch/pc")) {
				return {
					status: 200,
					body: JSON.stringify({
						code: 200,
						result: {
							songs: [
								{ id: 3460838827, name: "misplace", ar: [{ name: "Jane Remover" }], al: { name: "Misplace" }, dt: 233783 },
								{ id: 3460838038, name: "Misplace ★", ar: [{ name: "Jane Remover" }], al: { name: "Misplace" }, dt: 246346 },
							],
						},
					}),
				};
			}
			if (req.url.includes("music.163.com/api/song/lyric?id=3460838038")) {
				return { status: 200, body: JSON.stringify(makeLrcLines("So this is where I go", 10, true)) };
			}
			if (req.url.includes("music.163.com/api/song/lyric?id=3460838827")) {
				return { status: 200, body: JSON.stringify(makeLrcLines("old misplace", 8, true)) };
			}
			throw new Error(`Unexpected URL: ${req.url}`);
		},
	});

	const outUrl = new URL(result.url);
	assert.equal(outUrl.searchParams.get("subtype"), "External");
	assert.equal(result.headers.Host, "spclient.wg.spotify.com");
	assert.equal(result.headers[":authority"], "spclient.wg.spotify.com");

	const cached = tracksMap.get("7hMIWTHYN3EI7pX2Rp7Mrr");
	assert.equal(cached.v, CACHE_VERSION);
	assert.equal(cached.id, "7hMIWTHYN3EI7pX2Rp7Mrr");
	assert.equal(cached.NeteaseMusic.id, 3460838038);
	assert.equal(cached.externalTier, 2);
	assert.equal(cached.hasExternalLyric, true);
	assert.equal(cached.checkedLang, "ZH");
});

test("Loon VM: Embed failure falls back to oEmbed and still resolves Netease song", async () => {
	const { result, tracksMap } = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/trackFallback1?format=json",
		httpHandler: req => {
			if (req.url.includes("color-lyrics/v2/track/")) return { status: 404, body: "" };
			if (req.url.includes("open.spotify.com/embed/track/")) return { status: 503, body: "unavailable" };
			if (req.url.includes("open.spotify.com/oembed")) {
				return { status: 200, body: JSON.stringify({ title: "Misplace ★", author_name: "Jane Remover" }) };
			}
			if (req.url.includes("cloudsearch/pc")) {
				return {
					status: 200,
					body: JSON.stringify({
						code: 200,
						result: {
							songs: [{ id: 3460838038, name: "Misplace ★", ar: [{ name: "Jane Remover" }], al: { name: "Misplace" }, dt: 246346 }],
						},
					}),
				};
			}
			if (req.url.includes("song/lyric?id=3460838038")) {
				return { status: 200, body: JSON.stringify(makeLrcLines("So this is where I go", 8, true)) };
			}
			throw new Error(`Unexpected URL: ${req.url}`);
		},
	});

	assert.equal(new URL(result.url).searchParams.get("subtype"), "External");
	assert.equal(tracksMap.get("trackFallback1")?.NeteaseMusic?.id, 3460838038);
});

test("Loon VM: Credit-only German song is rejected; falls back to Translate on 200 and omits subtype on 404", async () => {
	const makeCreditHandler = spotifyStatus => req => {
		if (req.url.includes("color-lyrics/v2/track/")) return { status: spotifyStatus, body: "" };
		if (req.url.includes("open.spotify.com/embed/track/")) {
			return {
				status: 200,
				body: makeEmbedHtml({ name: "Westerland", artists: [{ name: "Die Ärzte" }], duration: 221000 }),
			};
		}
		if (req.url.includes("cloudsearch/pc")) {
			return {
				status: 200,
				body: JSON.stringify({
					code: 200,
					result: {
						songs: [{ id: 1438679210, name: "Westerland", ar: [{ name: "Die Ärzte" }], al: { name: "" }, dt: 221000 }],
					},
				}),
			};
		}
		if (req.url.includes("song/lyric?id=1438679210")) {
			return {
				status: 200,
				body: JSON.stringify({
					code: 200,
					lrc: { lyric: "[00:00.00-1] 作词 : Farin Urlaub\n[00:00.00-1] 作曲 : Farin Urlaub" },
				}),
			};
		}
		throw new Error(`Unexpected URL: ${req.url}`);
	};

	const res200 = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/deTrack200?format=json",
		httpHandler: makeCreditHandler(200),
	});
	assert.equal(new URL(res200.result.url).searchParams.get("subtype"), "Translate");
	const cached200 = res200.tracksMap.get("deTrack200");
	assert.equal(cached200.externalTier, 0);
	assert.equal(cached200.hasExternalLyric, false);
	assert.equal(cached200.NeteaseMusic, undefined);

	const res404 = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/deTrack404?format=json",
		httpHandler: makeCreditHandler(404),
	});
	assert.equal(new URL(res404.result.url).searchParams.has("subtype"), false);
	assert.equal(res404.tracksMap.get("deTrack404").externalTier, 0);
});

test("Loon VM: Untranslated German song (Tier 1) chooses Translate on 200 and External on 404", async () => {
	const makeTier1Handler = spotifyStatus => req => {
		if (req.url.includes("color-lyrics/v2/track/")) return { status: spotifyStatus, body: "" };
		if (req.url.includes("open.spotify.com/embed/track/")) {
			return {
				status: 200,
				body: makeEmbedHtml({ name: "Ein Kompliment", artists: [{ name: "Sportfreunde Stiller" }], duration: 197680 }),
			};
		}
		if (req.url.includes("cloudsearch/pc")) {
			return {
				status: 200,
				body: JSON.stringify({
					code: 200,
					result: {
						songs: [{ id: 1967052892, name: "Ein Kompliment", ar: [{ name: "Sportfreunde Stiller" }], al: { name: "" }, dt: 197680 }],
					},
				}),
			};
		}
		if (req.url.includes("song/lyric?id=1967052892")) {
			return { status: 200, body: JSON.stringify(makeLrcLines("Wenn man so will", 8, false)) };
		}
		throw new Error(`Unexpected URL: ${req.url}`);
	};

	const res200 = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/deTier1?format=json",
		httpHandler: makeTier1Handler(200),
	});
	assert.equal(new URL(res200.result.url).searchParams.get("subtype"), "Translate");
	assert.equal(res200.tracksMap.get("deTier1").externalTier, 1);

	const res404 = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/deTier1?format=json",
		httpHandler: makeTier1Handler(404),
	});
	assert.equal(new URL(res404.result.url).searchParams.get("subtype"), "External");
});

test("Loon VM: Stale pre-fix cache re-probes and upgrades from false/credit-only to v2", async () => {
	const staleStore = {
		DualSubs: JSON.stringify({
			Spotify: {
				Caches: {
					Metadatas: {
						Tracks: JSON.stringify([
							["staleMiss", { id: "staleMiss", track: "Misplace ★", artist: "Jane Remover", hasExternalLyric: false }],
							["staleCredit", { id: "staleCredit", track: "Westerland", artist: "Die Ärzte", hasExternalLyric: true, NeteaseMusic: { id: 1438679210 } }],
						]),
					},
				},
			},
		}),
	};

	const r1 = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/staleMiss?format=json",
		initialStore: staleStore,
		httpHandler: req => {
			if (req.url.includes("color-lyrics/v2/track/")) return { status: 404, body: "" };
			if (req.url.includes("cloudsearch/pc")) {
				return {
					status: 200,
					body: JSON.stringify({
						code: 200,
						result: { songs: [{ id: 3460838038, name: "Misplace ★", ar: [{ name: "Jane Remover" }], dt: 246346 }] },
					}),
				};
			}
			if (req.url.includes("song/lyric?id=3460838038")) {
				return { status: 200, body: JSON.stringify(makeLrcLines("So this is where I go", 10, true)) };
			}
			throw new Error(`Unexpected URL: ${req.url}`);
		},
	});
	assert.equal(new URL(r1.result.url).searchParams.get("subtype"), "External");
	assert.equal(r1.tracksMap.get("staleMiss").v, CACHE_VERSION);
	assert.equal(r1.tracksMap.get("staleMiss").NeteaseMusic.id, 3460838038);

	const r2 = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/staleCredit?format=json",
		initialStore: staleStore,
		httpHandler: req => {
			if (req.url.includes("color-lyrics/v2/track/")) return { status: 200, body: "" };
			if (req.url.includes("cloudsearch/pc")) {
				return {
					status: 200,
					body: JSON.stringify({
						code: 200,
						result: { songs: [{ id: 1438679210, name: "Westerland", ar: [{ name: "Die Ärzte" }], dt: 221000 }] },
					}),
				};
			}
			if (req.url.includes("song/lyric?id=1438679210")) {
				return { status: 200, body: JSON.stringify({ code: 200, lrc: { lyric: "[00:00.00-1] 作词 : Farin Urlaub" } }) };
			}
			throw new Error(`Unexpected URL: ${req.url}`);
		},
	});
	assert.equal(new URL(r2.result.url).searchParams.get("subtype"), "Translate");
	assert.equal(r2.tracksMap.get("staleCredit").v, CACHE_VERSION);
	assert.equal(r2.tracksMap.get("staleCredit").externalTier, 0);
	assert.equal(r2.tracksMap.get("staleCredit").NeteaseMusic, undefined);
});

test("Loon VM: -460 falls back to search/get/web, and total network error does not poison cache", async () => {
	// Fallback from cloudsearch/pc -460 to search/get/web 200
	const fallbackRun = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/fallback460?format=json",
		httpHandler: req => {
			if (req.url.includes("color-lyrics/v2/track/")) return { status: 404, body: "" };
			if (req.url.includes("open.spotify.com/embed/track/")) {
				return { status: 200, body: makeEmbedHtml({ name: "Misplace ★", artists: [{ name: "Jane Remover" }], duration: 246346 }) };
			}
			if (req.url.includes("cloudsearch/pc")) {
				return { status: 200, body: JSON.stringify({ code: -460, msg: "Cheating" }) };
			}
			if (req.url.includes("search/get/web")) {
				return {
					status: 200,
					body: JSON.stringify({
						code: 200,
						result: { songs: [{ id: 3460838038, name: "Misplace ★", artists: [{ name: "Jane Remover" }], duration: 246346 }] },
					}),
				};
			}
			if (req.url.includes("song/lyric?id=3460838038")) {
				return { status: 200, body: JSON.stringify(makeLrcLines("So this is where I go", 10, true)) };
			}
			throw new Error(`Unexpected URL: ${req.url}`);
		},
	});
	assert.equal(new URL(fallbackRun.result.url).searchParams.get("subtype"), "External");
	assert.equal(fallbackRun.tracksMap.get("fallback460").NeteaseMusic.id, 3460838038);

	// Both fail -> should NOT set checkedAt or v=2, and should strip stale unversioned NeteaseMusic
	const errRun = await runBundleInLoon({
		url: "https://spclient.wg.spotify.com/color-lyrics/v2/track/errTrack?format=json",
		initialStore: {
			DualSubs: JSON.stringify({
				Spotify: {
					Caches: {
						Metadatas: {
							Tracks: JSON.stringify([
								["errTrack", { id: "errTrack", track: "Misplace ★", artist: "Jane Remover", NeteaseMusic: { id: 999 } }],
							]),
						},
					},
				},
			}),
		},
		httpHandler: req => {
			if (req.url.includes("color-lyrics/v2/track/")) return { status: 200, body: "" };
			if (req.url.includes("cloudsearch/pc") || req.url.includes("search/get/web")) {
				return { status: 200, body: JSON.stringify({ code: -460, msg: "Cheating" }) };
			}
			throw new Error(`Unexpected URL: ${req.url}`);
		},
	});
	assert.equal(new URL(errRun.result.url).searchParams.get("subtype"), "Translate");
	const errCached = errRun.tracksMap.get("errTrack");
	assert.equal(errCached.checkedAt, undefined);
	assert.equal(errCached.v, undefined);
	assert.equal(errCached.NeteaseMusic, undefined);
});

test("DualSubs.Spotify.plugin regexes avoid lookaheads and match JSON & Proto color-lyrics URLs", async () => {
	const plugin = await readFile(PLUGIN_PATH, "utf8");
	const lines = plugin.split(/\r?\n/).filter(l => l.includes("\\/color-lyrics\\/v2\\/track\\/"));
	assert.equal(lines.length, 6);
	for (const line of lines) {
		assert.match(line, /\btimeout=15\b/, `missing timeout=15 in: ${line}`);
		assert.equal(line.includes("(?!"), false, `avoid unsupported lookahead in Loon regex: ${line}`);
	}

	const getRegex = tag => {
		const line = lines.find(l => l.includes(`tag=${tag}`));
		assert.ok(line, `missing tag ${tag}`);
		const pattern = line.split(/\s+/)[1];
		return new RegExp(pattern);
	};

	const reqJson = getRegex("🍿️ DualSubs.Spotify.Lyrics.request.json");
	const reqProto = getRegex("🍿️ DualSubs.Spotify.Lyrics.request.proto");
	const trJson = getRegex("🍿️ DualSubs.Spotify.Translate.Lyrics.response.json");
	const trProto = getRegex("🍿️ DualSubs.Spotify.Translate.Lyrics.response.proto");
	const exJson = getRegex("🍿️ DualSubs.Spotify.External.Lyrics.response.json");
	const exProto = getRegex("🍿️ DualSubs.Spotify.External.Lyrics.response.proto");

	const jsonUrl = "https://spclient.wg.spotify.com/color-lyrics/v2/track/7hMIWTHYN3EI7pX2Rp7Mrr/image/spotify%3Aimage%3Aab67616d?format=json&vocalRemoval=false&market=from_token";
	const protoUrl = "https://spclient.wg.spotify.com/color-lyrics/v2/track/7hMIWTHYN3EI7pX2Rp7Mrr?vocalRemoval=false&market=from_token";

	assert.equal(reqJson.test(jsonUrl), true);
	assert.equal(reqProto.test(jsonUrl), false);
	assert.equal(reqJson.test(protoUrl), false);
	assert.equal(reqProto.test(protoUrl), true);

	assert.equal(trJson.test(`${jsonUrl}&subtype=Translate`), true);
	assert.equal(trProto.test(`${protoUrl}&subtype=Translate`), true);

	assert.equal(exJson.test(`${jsonUrl}&subtype=External`), true);
	assert.equal(exProto.test(`${protoUrl}&subtype=External`), true);

	const extMetaLine = plugin.split(/\r?\n/).find(l => l.includes("ExtendedMetadata.response.proto"));
	assert.ok(extMetaLine, "missing ExtendedMetadata.response.proto rule");
	const extMetaRegex = new RegExp(extMetaLine.split(/\s+/)[1]);
	assert.equal(extMetaRegex.test("https://gae2-spclient.spotify.com:443/extended-metadata/v0/extended-metadata"), true);
	assert.equal(extMetaRegex.test("https://spclient.wg.spotify.com/extended-metadata/v0/extended-metadata"), true);
});

function pbVarint(v) {
	const out = [];
	let n = v >>> 0;
	while (n >= 0x80) {
		out.push((n & 0x7f) | 0x80);
		n >>>= 7;
	}
	out.push(n);
	return out;
}

function pbBytes(fn, arr) {
	return [...pbVarint((fn << 3) | 2), ...pbVarint(arr.length), ...arr];
}

function pbStr(fn, s) {
	return pbBytes(fn, Array.from(Buffer.from(s, "utf8")));
}

function pbBool(fn, b) {
	return [...pbVarint((fn << 3) | 0), b ? 1 : 0];
}

function makeBatchedResponse(extensionKind, uri, trackPayload) {
	const anyMsg = [...pbStr(1, "type.googleapis.com/spotify.metadata.Track"), ...pbBytes(2, trackPayload)];
	const entityData = [...pbStr(2, uri), ...pbBytes(3, anyMsg)];
	const extArray = [...pbVarint((2 << 3) | 0), ...pbVarint(extensionKind), ...pbBytes(3, entityData)];
	return new Uint8Array(pbBytes(2, extArray));
}

test("patchExtendedMetadata sets has_lyrics=true on TRACK_V4 (absent or false) and leaves EPISODE_V4/already-true untouched", async () => {
	// 1. Track with has_lyrics absent
	const trackNoFlag = new Uint8Array([...pbStr(2, "Misplace ★")]);
	const patchedAbsent = patchTrackHasLyrics(trackNoFlag);
	assert.equal(patchedAbsent.modified, true);
	assert.deepEqual(Array.from(patchedAbsent.bytes.slice(-3)), [0x90, 0x01, 0x01]);
	// Re-patching should be a no-op
	assert.equal(patchTrackHasLyrics(patchedAbsent.bytes).modified, false);

	// 2. Track with has_lyrics = false (0)
	const trackFalse = new Uint8Array([...pbStr(2, "Misplace ★"), ...pbBool(18, false)]);
	const patchedFalse = patchTrackHasLyrics(trackFalse);
	assert.equal(patchedFalse.modified, true);
	assert.deepEqual(Array.from(patchedFalse.bytes.slice(-3)), [0x90, 0x01, 0x01]);

	// 3. Full BatchedExtensionResponse with TRACK_V4 (kind=10)
	const batchedTrack = makeBatchedResponse(10, "spotify:track:7hMIWTHYN3EI7pX2Rp7Mrr", Array.from(trackNoFlag));
	const resTrack = patchBatchedExtensionResponse(batchedTrack);
	assert.equal(resTrack.modified, true);
	assert.equal(resTrack.patchedTracks, 1);
	assert.equal(patchBatchedExtensionResponse(resTrack.bytes).modified, false);

	// 4. Non-TRACK_V4 (EPISODE_V4, kind=12) must remain untouched
	const batchedEp = makeBatchedResponse(12, "spotify:episode:abc", Array.from(trackNoFlag));
	const resEp = patchBatchedExtensionResponse(batchedEp);
	assert.equal(resEp.modified, false);
	assert.equal(resEp.patchedTracks, 0);

	// 5. Execute actual js/extended-metadata.response.js in Loon VM
	const scriptSrc = await readFile(EXTENDED_META_SCRIPT_PATH, "utf8");
	let vmOut;
	vm.runInNewContext(scriptSrc, {
		Uint8Array,
		console: { log() {} },
		$response: { body: batchedTrack },
		$done: out => {
			vmOut = out;
		},
	});
	assert.ok(vmOut.body instanceof Uint8Array);
	assert.deepEqual(vmOut.body, resTrack.bytes);

	let vmNoop;
	vm.runInNewContext(scriptSrc, {
		Uint8Array,
		console: { log() {} },
		$response: { body: batchedEp },
		$done: out => {
			vmNoop = out;
		},
	});
	assert.deepEqual(Object.keys(vmNoop), []);
});
