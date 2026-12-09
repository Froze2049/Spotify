export const CACHE_VERSION = 2;
export const NEGATIVE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

export const NETEASE_HEADERS = {
	Accept: "application/json",
	Referer: "https://music.163.com/",
	Origin: "https://music.163.com",
	Cookie: "os=pc; appver=2.9.7",
	"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const NOISE_BRACKET_RE = /[\(\[（【]\s*(?:(?:feat|ft|featuring|with)\.?\s+[^)\]）】]*|(?:(?:\d{4}\s*)?remaster(?:ed)?(?:\s*\d{4})?|deluxe(?:\s+edition)?|explicit|clean|bonus\s+track|single\s+version|album\s+version|radio\s+edit|mono|stereo|expanded(?:\s+edition)?|anniversary(?:\s+edition)?|original\s+[^)\]）】]*soundtrack|from\s+[^)\]）】]*))\s*[\)\]）】]/gi;
const NOISE_DASH_RE = /\s*[-–—]\s*(?:(?:\d{4}\s*)?remaster(?:ed)?(?:\s*\d{4})?|single\s+version|album\s+version|radio\s+edit|bonus\s+track|deluxe(?:\s+edition)?|explicit|clean|mono|stereo|from\s+.*|original\s+.*soundtrack)\s*$/i;
const INLINE_FEAT_RE = /\s+(?:feat|ft|featuring)\.?\s+.+$/i;
const DECOR_SYM_RE = /[★☆♡♥❤❥✦✧✩✪✫✬✭✮✯✰♪♫♬♩•·†‡※™®©℠\u2600-\u27BF\uFE0F]/g;

const PURE_MUSIC_RE = /(纯音乐|请欣赏|此歌曲为没有填词|暂无歌词|暂无翻译|instrumental\s*only|no\s*lyrics|music\s*only)/i;
const CREDIT_ZH_RE = /^(?:作词|作曲|词|曲|词曲|填词|谱曲|编曲|制作人|制作|出品人?|监制|统筹|策划|人声|演唱|主唱|歌手|原唱|和声|合声|伴唱|录音师?|混音师?|母带(?:工程)?师?|母带处理|后期|缩混|吉他|木吉他|电吉他|贝斯|鼓|架子鼓|键盘|钢琴|弦乐|小提琴|大提琴|萨克斯|合成器|编程|程序|配唱|声乐|录制|录音棚|录音室|混音室|母带棚|音乐总监|艺术总监|视觉|封面|文案|翻译|校对|时间轴|歌词贡献者?|翻译贡献者?|OP|SP|发行|版权|出品|鸣谢|特别鸣谢|企划|宣传|推广|总监|导演|指挥|乐团|演奏|配乐|音效|采样|BPM)\s*[:：\/]/i;
const CREDIT_EN_RE = /^(?:lyrics?|lyricist|music|composer|composed|written|writer|songwriter|arranged|arranger|arrangement|produced|producer|executive\s+producer|co-?producer|vocals?|singer|artist|performer|performed|featuring|mixed|mixing|mastered|mastering|recorded|recording|engineered|engineer|guitar|bass|drums|piano|keys|keyboards|strings|synth|synthesizer|programming|background\s+vocals|backing\s+vocals|copyright|published|publisher|label|credits?|translated|translator)(?:\s+by\b\s*[:：]?|\s*[:：])/i;

/**
 * Clean decorative symbols and edition/featuring noise from a track title.
 * @param {string} title
 * @returns {string}
 */
export function cleanTrackTitle(title = "") {
	const cleaned = String(title)
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/[\u201C\u201D]/g, '"')
		.replace(/\u3000/g, " ")
		.replace(NOISE_BRACKET_RE, " ")
		.replace(NOISE_DASH_RE, "")
		.replace(INLINE_FEAT_RE, "")
		.replace(DECOR_SYM_RE, " ")
		.replace(/\s+/g, " ")
		.trim();
	return cleaned || String(title).trim();
}

/**
 * Strip remaining parenthetical/bracketed or dash subtitles if a usable base remains.
 * @param {string} title
 * @returns {string}
 */
export function stripAllSubtitles(title = "") {
	const stripped = String(title)
		.replace(/[\(\[（【][^)\]）】]*[\)\]）】]/g, " ")
		.replace(/\s+[-–—]\s+.*$/, "")
		.replace(/\s+/g, " ")
		.trim();
	return stripped.length >= 2 ? stripped : String(title).trim();
}

/**
 * Normalize text for fuzzy title/artist comparison across accents and scripts.
 * @param {string} str
 * @returns {string}
 */
export function normalizeText(str = "") {
	return String(str)
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/ß/g, "ss")
		.toLowerCase()
		.replace(DECOR_SYM_RE, " ")
		.replace(/[^a-z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff]+/g, " ")
		.trim();
}

function hasCJK(str = "") {
	return /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(str);
}

function extractArtists(trackInfo) {
	if (Array.isArray(trackInfo?.artists) && trackInfo.artists.length > 0) {
		return trackInfo.artists.map(a => String(a || "").trim()).filter(Boolean);
	}
	if (trackInfo?.artist) {
		return String(trackInfo.artist)
			.split(/\s*,\s*/)
			.map(a => a.trim())
			.filter(Boolean);
	}
	return [];
}

/**
 * Build up to 3 deduplicated search queries ordered from cleanest to fallback.
 * @param {object} trackInfo
 * @returns {string[]}
 */
export function buildSearchQueries(trackInfo = {}) {
	const rawTrack = String(trackInfo?.track || "").trim();
	const artists = extractArtists(trackInfo);
	const primaryArtist = artists[0] || "";
	const cleanTitle = cleanTrackTitle(rawTrack);
	const baseTitle = stripAllSubtitles(cleanTitle);

	const candidates = [
		`${cleanTitle} ${primaryArtist}`.trim(),
		`${baseTitle} ${primaryArtist}`.trim(),
		`${rawTrack} ${primaryArtist}`.trim(),
	];
	if (baseTitle.length >= 2 && primaryArtist) {
		candidates.push(baseTitle);
	}

	const seen = new Set();
	const out = [];
	for (const query of candidates) {
		const key = query.toLowerCase().replace(/\s+/g, " ").trim();
		if (key && !seen.has(key)) {
			seen.add(key);
			out.push(query.trim());
		}
	}
	return out.slice(0, 3);
}

/**
 * Score a Netease candidate song against Spotify track metadata.
 * Returns < 30 for weak matches and -100 if title does not match.
 * @param {object} song
 * @param {object} trackInfo
 * @returns {number}
 */
export function scoreCandidate(song = {}, trackInfo = {}) {
	const rawTrack = String(trackInfo?.track || "");
	const songName = String(song?.name || "");
	const songArtists = Array.isArray(song?.artists) ? song.artists : [];
	const songAlias = Array.isArray(song?.alias) ? song.alias : [];
	const songAlbum = String(song?.album || "");
	const songDuration = Number(song?.duration) || 0;

	const cleanTitle = cleanTrackTitle(rawTrack);
	const baseTitle = stripAllSubtitles(cleanTitle);
	const artists = extractArtists(trackInfo);
	const targetDur = Number(trackInfo?.duration) || 0;

	const nRaw = normalizeText(rawTrack);
	const nClean = normalizeText(cleanTitle);
	const nBase = normalizeText(baseTitle);
	const nSong = normalizeText(songName);
	const nSongClean = normalizeText(cleanTrackTitle(songName));
	const nSongBase = normalizeText(stripAllSubtitles(cleanTrackTitle(songName)));

	let titleScore = -50;
	if (songName.trim().toLowerCase() === rawTrack.trim().toLowerCase() && rawTrack.trim()) {
		titleScore = 55;
	} else if ((nSong && (nSong === nRaw || nSong === nClean)) || (nSongClean && nClean && nSongClean === nClean)) {
		titleScore = 50;
	} else if (nSongBase && nBase && nSongBase === nBase) {
		titleScore = 44;
	} else if (nSong && nBase && (nSong.includes(nBase) || nBase.includes(nSong))) {
		const ratio = Math.min(nSong.length, nBase.length) / Math.max(nSong.length, nBase.length);
		titleScore = ratio >= 0.45 ? 32 : 12;
	} else if (nBase && nSongClean) {
		const tokA = new Set(nBase.split(" ").filter(Boolean));
		const tokB = new Set(nSongClean.split(" ").filter(Boolean));
		let inter = 0;
		for (const w of tokA) {
			if (tokB.has(w)) inter++;
		}
		const overlap = tokA.size ? inter / tokA.size : 0;
		if (overlap >= 0.6) titleScore = 22;
	}

	for (const alias of songAlias) {
		const nAlias = normalizeText(alias);
		if (!nAlias) continue;
		if ((nClean && nAlias === nClean) || (nBase && nAlias === nBase)) {
			titleScore = Math.max(titleScore, 46);
		} else if (nBase && (nAlias.includes(nBase) || nBase.includes(nAlias))) {
			const ratio = Math.min(nAlias.length, nBase.length) / Math.max(nAlias.length, nBase.length);
			if (ratio >= 0.5) titleScore = Math.max(titleScore, 32);
		}
	}

	if (titleScore <= 0) return -100;

	let artistScore = 0;
	if (artists.length > 0 && songArtists.length > 0) {
		const nTargets = artists.map(normalizeText).filter(Boolean);
		const nCands = songArtists.map(normalizeText).filter(Boolean);
		let exact = false;
		let partial = false;
		for (const a of nTargets) {
			for (const b of nCands) {
				if (a === b) exact = true;
				else if (a.includes(b) || b.includes(a)) partial = true;
			}
		}
		if (exact) artistScore = 30;
		else if (partial) artistScore = 20;
		else {
			const targetCJK = hasCJK(artists.join(" "));
			const candCJK = hasCJK(songArtists.join(" "));
			artistScore = targetCJK !== candCJK ? 0 : -25;
		}
	}

	let durScore = 0;
	if (targetDur > 0 && songDuration > 0) {
		const diff = Math.abs(songDuration - targetDur);
		if (diff <= 2000) durScore = 30;
		else if (diff <= 5000) durScore = 20;
		else if (diff <= 10000) durScore = 8;
		else if (diff <= 20000) durScore = 0;
		else if (diff <= 45000) durScore = -12;
		else durScore = -30;
	}

	let penalty = 0;
	const candMeta = `${songName} ${songAlbum} ${songArtists.join(" ")}`;
	const rawLower = rawTrack.toLowerCase();
	const badGroups = [
		{ re: /(?:cover|翻唱|karaoke|卡拉ok|伴奏|instrumental|钢琴版|钢琴曲|piano\s*ver|tribute|ringtone|铃声|翻自)/i, pen: 35 },
		{ re: /(?:remix|dj版|sped\s*up|slowed|8d\b|mashup|\bmixed\b)/i, pen: 20 },
		{ re: /(?:\blive\b|现场|concert)/i, pen: 20 },
		{ re: /(?:\bacoustic\b|unplugged)/i, pen: 15 },
	];
	for (const group of badGroups) {
		if (group.re.test(candMeta) && !group.re.test(rawLower)) {
			penalty += group.pen;
		}
	}

	return titleScore + artistScore + durScore - penalty;
}

/**
 * Parse LRC/YRC/JSON-LRC lines matching External.Lyrics.response.bundle.js parsing behavior.
 * Rejects unsynced plain lines and Netease [00:00.00-1] metadata sentinels.
 * @param {string} raw
 * @returns {Array<{timeMs: number, text: string}>}
 */
export function parseSyncedLines(raw = "") {
	const out = [];
	for (const rawLine of String(raw || "").split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line) continue;
		if (line.startsWith("{")) {
			try {
				const obj = JSON.parse(line);
				const text = (obj?.c || []).map(x => x?.tx || "").join("").trim();
				if (text) out.push({ timeMs: Math.max(0, Number(obj?.t) || 0), text });
			} catch {}
			continue;
		}
		if (!line.startsWith("[")) continue;
		if (/^\[(?:ti|ar|al|by|offset|re|ve|length|id):/i.test(line)) continue;

		let match = line.match(/^\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\](.*)$/);
		if (match) {
			const min = Number.parseInt(match[1], 10);
			const sec = Number.parseInt(match[2], 10);
			const frac = match[3] ? Number.parseInt(match[3].padEnd(3, "0"), 10) : 0;
			const text = match[4].replace(/\(\d+,\d+,\d+\)/g, "").trim();
			if (text) out.push({ timeMs: (min * 60 + sec) * 1000 + frac, text });
			continue;
		}

		match = line.match(/^\[(\d+),(\d+)\](.*)$/);
		if (match) {
			const timeMs = Number.parseInt(match[1], 10);
			const text = match[3].replace(/\(\d+,\d+,\d+\)/g, "").trim();
			if (text) out.push({ timeMs, text });
		}
	}
	return out;
}

/**
 * Return true if a lyric line is empty, punctuation-only, a pure-music notice, or a credit line.
 * @param {string} text
 * @param {number} timeMs
 * @returns {boolean}
 */
export function isCreditLine(text = "", timeMs = 0) {
	const trimmed = String(text || "").trim();
	if (!trimmed) return true;
	if (/^[\s~～\-—_….,，。!！?？♪♫🎵🎶*·•]+$/.test(trimmed)) return true;
	if (PURE_MUSIC_RE.test(trimmed)) return true;
	if (CREDIT_ZH_RE.test(trimmed)) return true;
	if (CREDIT_EN_RE.test(trimmed)) return true;
	if (timeMs <= 2000 && /^[^-]{1,40}\s*-\s*[^-]{1,40}$/.test(trimmed)) return true;
	return false;
}

/**
 * Evaluate Netease /api/song/lyric response quality.
 * - tier 0: unusable (API error, nolyric, pure music, unsynced, or credit-only)
 * - tier 1: valid synced primary lyrics, but lacks translation and not already in targetLang
 * - tier 2: valid synced primary lyrics with sufficient translation OR already in targetLang
 * @param {object} ldata
 * @param {string} [targetLang="ZH"]
 * @returns {{tier: number, networkError: boolean, reason?: string, all?: number, real?: number, realCount?: number, transCount?: number, hasTranslation?: boolean, isAlreadyTarget?: boolean}}
 */
export function evaluateNeteaseLyric(ldata, targetLang = "ZH") {
	if (!ldata || ldata.code !== 200) {
		return { tier: 0, networkError: true, reason: "api_error" };
	}
	if (ldata.nolyric || ldata.uncollected) {
		return { tier: 0, networkError: false, reason: "nolyric" };
	}
	const primaryRaw = (ldata?.yrc?.lyric ?? ldata?.klyric?.lyric) || ldata?.lrc?.lyric || "";
	const transRaw = ldata?.ytlrc?.lyric ?? ldata?.tlyric?.lyric ?? "";
	if (!String(primaryRaw).trim()) {
		return { tier: 0, networkError: false, reason: "empty" };
	}
	const nonEmptyRawLines = String(primaryRaw).split(/\r?\n/).filter(l => l.trim().length > 0);
	if (PURE_MUSIC_RE.test(primaryRaw) && nonEmptyRawLines.length <= 6) {
		return { tier: 0, networkError: false, reason: "pure_music" };
	}

	const allLines = parseSyncedLines(primaryRaw);
	const realLines = allLines.filter(l => !isCreditLine(l.text, l.timeMs));
	const distinctTs = new Set(realLines.map(l => Math.floor(l.timeMs / 1000)));
	if (realLines.length < 4 || distinctTs.size < 3) {
		return {
			tier: 0,
			networkError: false,
			reason: "credit_or_too_short",
			all: allLines.length,
			real: realLines.length,
		};
	}

	const transLines = parseSyncedLines(transRaw).filter(l => !isCreditLine(l.text, l.timeMs));
	const hasTranslation = transLines.length >= 3 && transLines.length / realLines.length >= 0.25;

	const targetIsZH = /^ZH/i.test(targetLang || "ZH");
	let isAlreadyTarget = false;
	if (targetIsZH) {
		const joined = realLines.map(l => l.text).join("").replace(/\s+/g, "");
		if (joined.length > 0) {
			const han = (joined.match(/[\u4e00-\u9fff]/g) || []).length;
			const kana = (joined.match(/[\u3040-\u30ff]/g) || []).length;
			if (han / joined.length >= 0.4 && kana / joined.length < 0.05) {
				isAlreadyTarget = true;
			}
		}
	}

	const tier = hasTranslation || isAlreadyTarget ? 2 : 1;
	return {
		tier,
		networkError: false,
		realCount: realLines.length,
		transCount: transLines.length,
		hasTranslation,
		isAlreadyTarget,
	};
}

/**
 * Fetch Spotify track metadata from Embed page with oEmbed fallback.
 * @param {string} trackId
 * @param {Function} fetchFn
 * @returns {Promise<{id: string, track: string, artists: string[], artist: string, album: string, duration: number}|null>}
 */
export async function fetchSpotifyTrackMeta(trackId, fetchFn) {
	try {
		const embedResp = await fetchFn({
			url: `https://open.spotify.com/embed/track/${trackId}`,
			headers: {
				Accept: "text/html,application/xhtml+xml",
				"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
			},
			timeout: 4,
		});
		const html = embedResp?.body ?? "";
		const match = html.match(/<script[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
		if (match) {
			const nextData = JSON.parse(match[1]);
			const entity = nextData?.props?.pageProps?.state?.data?.entity;
			if (entity?.name) {
				const artists = (entity.artists || []).map(a => a?.name).filter(Boolean);
				return {
					id: trackId,
					track: entity.name,
					artists,
					artist: artists.join(", "),
					album: "",
					duration: entity.duration || 0,
				};
			}
		}
	} catch {}

	try {
		const oembedResp = await fetchFn({
			url: `https://open.spotify.com/oembed?url=https://open.spotify.com/track/${trackId}`,
			headers: {
				Accept: "application/json",
				"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
			},
			timeout: 3,
		});
		const odata = JSON.parse(oembedResp?.body ?? "{}");
		if (odata?.title) {
			const artists = odata.author_name ? [odata.author_name] : [];
			return {
				id: trackId,
				track: odata.title,
				artists,
				artist: odata.author_name || "",
				album: "",
				duration: 0,
			};
		}
	} catch {}

	return null;
}

function normalizeNeteaseSongs(rawSongs = []) {
	return (Array.isArray(rawSongs) ? rawSongs : []).map(s => ({
		id: s?.id,
		name: s?.name || "",
		artists: (s?.ar || s?.artists || []).map(a => a?.name).filter(Boolean),
		album: s?.al?.name || s?.album?.name || "",
		duration: Number(s?.dt ?? s?.duration) || 0,
		alias: Array.isArray(s?.alia) ? s.alia : Array.isArray(s?.alias) ? s.alias : [],
	}));
}

/**
 * Search Netease Cloud Music with cloudsearch/pc and search/get/web fallback.
 * @param {string} keyword
 * @param {Function} fetchFn
 * @returns {Promise<{songs: Array, ok: boolean, networkError: boolean}>}
 */
export async function searchNeteaseSongs(keyword, fetchFn) {
	const encoded = encodeURIComponent(keyword);
	const endpoints = [
		`https://music.163.com/api/cloudsearch/pc?type=1&limit=10&offset=0&s=${encoded}`,
		`https://music.163.com/api/search/get/web?type=1&limit=10&offset=0&s=${encoded}`,
	];

	for (const url of endpoints) {
		try {
			const res = await fetchFn({
				url,
				headers: { ...NETEASE_HEADERS },
				timeout: 4,
			});
			const status = res?.statusCode ?? res?.status;
			if (status !== undefined && (status < 200 || status >= 300)) continue;
			const data = JSON.parse(res?.body ?? "{}");
			if (data?.code === 200) {
				return {
					songs: normalizeNeteaseSongs(data?.result?.songs),
					ok: true,
					networkError: false,
				};
			}
		} catch {}
	}

	return { songs: [], ok: false, networkError: true };
}

/**
 * Search and rank Netease candidates, probing lyrics in parallel to find the highest tier match.
 * @param {object} trackInfo
 * @param {Function} fetchFn
 * @param {string} [targetLang="ZH"]
 * @param {number} [budgetMs=6500]
 * @returns {Promise<{tier: number, songId: number|null, hadError: boolean}>}
 */
export async function resolveNeteaseTrack(trackInfo, fetchFn, targetLang = "ZH", budgetMs = 6500) {
	const queries = buildSearchQueries(trackInfo);
	const deadline = Date.now() + budgetMs;
	const checkedIds = new Set();
	let best = null;
	let hadNetworkError = false;
	let hadSuccessfulQuery = false;

	for (const query of queries) {
		if (best?.tier === 2 || Date.now() > deadline) break;

		const searchRes = await searchNeteaseSongs(query, fetchFn);
		if (!searchRes.ok) {
			hadNetworkError = true;
			continue;
		}

		const ranked = searchRes.songs
			.map(song => ({ song, score: scoreCandidate(song, trackInfo) }))
			.filter(item => item.score >= 30 && item.song?.id != null && !checkedIds.has(item.song.id))
			.sort((a, b) => b.score - a.score)
			.slice(0, 3);

		if (ranked.length === 0) {
			if (checkedIds.size === 0) hadSuccessfulQuery = true;
			continue;
		}

		for (const item of ranked) checkedIds.add(item.song.id);

		const lyricSettled = await Promise.allSettled(
			ranked.map(async cand => {
				const lres = await fetchFn({
					url: `https://music.163.com/api/song/lyric?id=${cand.song.id}&lv=-1&yv=-1&tv=-1`,
					headers: { ...NETEASE_HEADERS },
					timeout: 4,
				});
				const status = lres?.statusCode ?? lres?.status;
				if (status !== undefined && (status < 200 || status >= 300)) {
					return { ...cand, eval: { tier: 0, networkError: true, reason: "http_error" } };
				}
				const ldata = JSON.parse(lres?.body ?? "{}");
				return { ...cand, eval: evaluateNeteaseLyric(ldata, targetLang) };
			}),
		);

		for (const item of lyricSettled) {
			if (item.status !== "fulfilled") {
				hadNetworkError = true;
				continue;
			}
			const r = item.value;
			if (r.eval.networkError) {
				hadNetworkError = true;
			} else {
				hadSuccessfulQuery = true;
			}
			if (r.eval.tier === 0) continue;

			const rTrans = r.eval.transCount ?? 0;
			const bestTrans = best?.eval?.transCount ?? 0;
			if (
				!best ||
				r.eval.tier > best.eval.tier ||
				(r.eval.tier === best.eval.tier && (r.score > best.score || (r.score === best.score && rTrans > bestTrans)))
			) {
				best = r;
			}
		}
	}

	return {
		tier: best?.eval?.tier ?? 0,
		songId: best?.song?.id ?? null,
		hadError: !best && hadNetworkError && !hadSuccessfulQuery,
	};
}

/**
 * Determine whether cached track metadata should be re-probed against Netease.
 * @param {object} trackInfo
 * @param {string} targetLang
 * @param {number} [now=Date.now()]
 * @returns {boolean}
 */
export function shouldReprobeCache(trackInfo, targetLang, now = Date.now()) {
	if (!trackInfo || trackInfo.v !== CACHE_VERSION) return true;
	if (trackInfo.checkedLang !== targetLang) return true;
	if (trackInfo.externalTier === undefined) return true;
	if (trackInfo.externalTier === 0 && (!trackInfo.checkedAt || now - trackInfo.checkedAt >= NEGATIVE_CACHE_TTL_MS)) {
		return true;
	}
	if (trackInfo.externalTier > 0 && !trackInfo.NeteaseMusic?.id) return true;
	return false;
}

/**
 * Decide which subtype query parameter should be forwarded for Spotify color-lyrics.
 * Never forces "External" when externalTier === 0.
 * @param {{types: string[], lrcVendor?: string, externalTier: number, isOfficial200: boolean}} params
 * @returns {"External"|"Translate"|null}
 */
export function decideSubtype({ types = [], lrcVendor = "NeteaseMusic", externalTier = 0, isOfficial200 = false }) {
	const hasExternal = types.includes("External");
	const hasTranslate = types.includes("Translate");

	if (lrcVendor && lrcVendor !== "NeteaseMusic" && lrcVendor !== "NeteaseMusicNodeJS") {
		if (isOfficial200 && hasTranslate) return "Translate";
		if (hasExternal) return "External";
		return null;
	}

	if (hasExternal && hasTranslate) {
		if (externalTier === 2) return "External";
		if (externalTier === 1) return isOfficial200 ? "Translate" : "External";
		return isOfficial200 ? "Translate" : null;
	}
	if (hasExternal) {
		return externalTier > 0 ? "External" : null;
	}
	if (hasTranslate) {
		return isOfficial200 ? "Translate" : null;
	}
	return null;
}
