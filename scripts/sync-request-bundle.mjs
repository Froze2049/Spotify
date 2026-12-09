import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const BUNDLE_PATH = new URL("../js/request.bundle.js", import.meta.url);
const EXTERNAL_LYRICS_PATH = new URL("../src/function/externalLyrics.mjs", import.meta.url);
const BUNDLE_VERSION = "1.10.5";

async function main() {
	const existing = await readFile(BUNDLE_PATH, "utf8");
	const preambleStart = existing.indexOf("const e=(()=>{");
	const preambleEnd = existing.indexOf("let p;const g=new URL($request.url);");
	if (preambleStart === -1 || preambleEnd === -1 || preambleEnd <= preambleStart) {
		throw new Error("Could not locate @nsnanocat/util preamble boundaries in js/request.bundle.js");
	}
	const preamble = existing.slice(preambleStart, preambleEnd);

	const extSource = await readFile(EXTERNAL_LYRICS_PATH, "utf8");
	const strippedExt = extSource.replace(/^export\s+/gm, "");
	const extFactory = `const __ext=(()=>{\n${strippedExt}\nreturn{CACHE_VERSION,NEGATIVE_CACHE_TTL_MS,NETEASE_HEADERS,cleanTrackTitle,stripAllSubtitles,normalizeText,buildSearchQueries,scoreCandidate,parseSyncedLines,isCreditLine,evaluateNeteaseLyric,fetchSpotifyTrackMeta,searchNeteaseSongs,resolveNeteaseTrack,shouldReprobeCache,decideSubtype};\n})();`;

	const nowStr = new Date().toLocaleString("zh-CN", { timeZone: "PRC" });
	const banner = `console.log(${JSON.stringify(`Date: ${nowStr}`)}),console.log(${JSON.stringify(`Version: ${BUNDLE_VERSION}`)}),console.log("request.bundle.js"),console.log("🍿️ DualSubs: 🎵 Spotify");`;

	const tail = `let p;const g=new URL($request.url);t.info(\`url: \${g.toJSON()}\`);const f=g.pathname.split("/").filter(Boolean);t.info(\`PATHs: \${f}\`);const b=($request.headers?.["Content-Type"]??$request.headers?.["content-type"])?.split(";")?.[0];t.info(\`FORMAT: \${b}\`);
${extFactory}
(async()=>{const{Settings:a,Caches:s}=function(e,a,s){t.log("☑️ Set Environment Variables");const{Settings:o,Caches:r,Configs:c}=l(e,a,s);return Array.isArray(o?.Types)||(o.Types=o.Types?[o.Types]:[]),t.info("typeof Settings: "+typeof o,\`Settings: \${JSON.stringify(o,null,2)}\`),("object"!=typeof r?.Playlists||Array.isArray(r?.Playlists))&&(r.Playlists={}),r.Playlists.Master=new Map(JSON.parse(r?.Playlists?.Master||"[]")),r.Playlists.Subtitle=new Map(JSON.parse(r?.Playlists?.Subtitle||"[]")),"object"!=typeof r?.Subtitles&&(r.Subtitles=new Map(JSON.parse(r?.Subtitles||"[]"))),("object"!=typeof r?.Metadatas||Array.isArray(r?.Metadatas))&&(r.Metadatas={}),"object"!=typeof r?.Metadatas?.Tracks&&(r.Metadatas.Tracks=new Map(JSON.parse(r?.Metadatas?.Tracks||"[]"))),t.log("✅ Set Environment Variables"),{Settings:o,Caches:r,Configs:c}}("DualSubs","Spotify",i);t.logLevel=a.LogLevel;const o=g.searchParams.get("subtype")??a.Type,r=[g.searchParams.get("lang")?.toUpperCase?.()??a.Languages[0],(g.searchParams.get("tlang")??s?.tlang)?.toUpperCase?.()??a.Languages[1]];t.info(\`Type: \${o}\`,\`Languages: \${r}\`);let u={};switch($request.method){case"POST":case"PUT":case"PATCH":case"DELETE":switch(b){case void 0:case"application/x-www-form-urlencoded":case"text/plain":default:case"application/x-mpegURL":case"application/x-mpegurl":case"application/vnd.apple.mpegurl":case"audio/mpegurl":case"text/xml":case"text/html":case"text/plist":case"application/xml":case"application/plist":case"application/x-plist":case"text/vtt":case"application/vtt":case"text/json":case"application/json":break;case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":case"application/grpc":case"application/grpc+proto":case"application/octet-stream":{let t="Quantumult X"===e?new Uint8Array($request.bodyBytes??[]):$request.body??new Uint8Array;switch(b){case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":switch(g.pathname){case"/bootstrap/v1/bootstrap":case"/user-customization-service/v1/customize":delete $request.headers?.["If-None-Match"],delete $request.headers?.["if-none-match"]}}$request.body=t;break}}case"GET":if(g.pathname.startsWith("/color-lyrics/v2/track/")){const trackId=f?.[3];t.debug("trackId: "+trackId);const detectPromise=c({...$request,headers:{...($request.headers||{})},timeout:5});let trackInfo=s.Metadatas.Tracks.get(trackId);if(trackInfo&&!trackInfo.id)trackInfo.id=trackId;let needSave=!1;if(!trackInfo?.track){const fetchedMeta=await __ext.fetchSpotifyTrackMeta(trackId,c);if(fetchedMeta?.track){trackInfo={...(trackInfo||{}),...fetchedMeta};needSave=!0;}}const lrcVendor=a.LrcVendor||"NeteaseMusic";const targetLang=r[1]||"ZH";const useNeteaseProbe=a.Types.includes("External")&&(lrcVendor==="NeteaseMusic"||lrcVendor==="NeteaseMusicNodeJS");if(useNeteaseProbe&&trackInfo?.track&&__ext.shouldReprobeCache(trackInfo,targetLang)){const res=await __ext.resolveNeteaseTrack(trackInfo,c,targetLang);if(!res.hadError){trackInfo.v=__ext.CACHE_VERSION;trackInfo.checkedLang=targetLang;trackInfo.checkedAt=Date.now();trackInfo.externalTier=res.tier;trackInfo.hasExternalLyric=res.tier>0;if(res.tier>0&&res.songId){trackInfo.NeteaseMusic={id:res.songId};}else{delete trackInfo.NeteaseMusic;}needSave=!0;}else if(trackInfo.v!==__ext.CACHE_VERSION&&trackInfo.NeteaseMusic){delete trackInfo.NeteaseMusic;needSave=!0;}}if(needSave&&trackInfo?.track){trackInfo.id=trackId;s.Metadatas.Tracks.set(trackId,trackInfo);s.Metadatas.Tracks=Array.from(s.Metadatas.Tracks||[]).slice(-(a.CacheSize||100));n.setItem("@DualSubs.Spotify.Caches.Metadatas.Tracks",s.Metadatas.Tracks);}let isOfficial200=!1;try{const detectStatus=await detectPromise;isOfficial200=(detectStatus?.statusCode??detectStatus?.status)===200;}catch(err){t.debug("detectStatus.error: "+err);}const effectiveTier=trackInfo?.v===__ext.CACHE_VERSION?(trackInfo.externalTier??0):0;const subtype=__ext.decideSubtype({types:a.Types,lrcVendor,externalTier:effectiveTier,isOfficial200});if(subtype)g.searchParams.set("subtype",subtype);else g.searchParams.delete("subtype");}}$request.url=g.toString(),t.debug(\`$request.url: \${$request.url}\`)})().catch(e=>t.error(e)).finally(()=>{switch(typeof p){case"object":if(p.headers,p.headers,"Quantumult X"===e)p.status||(p.status="HTTP/1.1 200 OK"),delete p.headers?.["Content-Length"],delete p.headers?.["content-length"],delete p.headers?.["Transfer-Encoding"],r(p);else r({response:p});break;case"undefined":r($request);break;default:t.error("不合法的 $response 类型: "+typeof p)}});`;

	const output = `${banner}${preamble}${tail}\n`;
	new vm.Script(output, { filename: "js/request.bundle.js" });
	await writeFile(BUNDLE_PATH, output, "utf8");
	console.log(`Synced js/request.bundle.js successfully (${output.length} bytes).`);
}

main().catch(err => {
	console.error(err);
	process.exit(1);
});
