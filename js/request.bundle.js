console.log("Date: 2026/12/9 20:39:41"),console.log("Version: 1.10.5"),console.log("request.bundle.js"),console.log("🍿️ DualSubs: 🎵 Spotify");const e=(()=>{const e=e=>e in globalThis;switch(!0){case e("$task"):return"Quantumult X";case e("$loon"):return"Loon";case e("$rocket"):return"Shadowrocket";case e("Egern"):return"Egern";case Boolean(globalThis.$environment?.["surge-version"]):return"Surge";case Boolean(globalThis.$environment?.["stash-version"]):return"Stash";case e("Cloudflare"):return"Worker";case Boolean(globalThis.process?.versions?.node):return"Node.js";default:return}})();class t{static#e=new Map([]);static#t=[];static#a=new Map([]);static clear=()=>{};static count=(e="default")=>{switch(t.#e.has(e)){case!0:t.#e.set(e,t.#e.get(e)+1);break;case!1:t.#e.set(e,0)}t.log(`${e}: ${t.#e.get(e)}`)};static countReset=(e="default")=>{switch(t.#e.has(e)){case!0:t.#e.set(e,0),t.log(`${e}: ${t.#e.get(e)}`);break;case!1:t.warn(`Counter "${e}" doesn’t exist`)}};static debug=(...e)=>{t.#s<4||(e=e.map(e=>`🅱️ ${e}`),t.log(...e))};static error(...a){if(!(t.#s<1)){switch(e){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:a=a.map(e=>`❌ ${e}`);break;case"Worker":case"Node.js":a=a.map(e=>`❌ ${e?.stack??e}`)}t.log(...a)}}static exception=(...e)=>t.error(...e);static group=e=>t.#t.unshift(e);static groupEnd=()=>t.#t.shift();static info(...e){t.#s<3||(e=e.map(e=>`ℹ️ ${e}`),t.log(...e))}static#s=3;static get logLevel(){switch(t.#s){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(e){switch(typeof e){case"string":e=e.toLowerCase();break;case"number":break;default:e="warn"}switch(e){case 0:case"off":t.#s=0;break;case 1:case"error":t.#s=1;break;case 2:case"warn":case"warning":default:t.#s=2;break;case 3:case"info":t.#s=3;break;case 4:case"debug":t.#s=4;break;case 5:case"all":t.#s=5}}static log=(...e)=>{0!==t.#s&&(e=e.flatMap(e=>{switch(typeof e){case"object":return[JSON.stringify(e)];case"bigint":case"number":case"boolean":return[e.toString()];case"string":return e.split(/\r?\n/u);default:return[e]}}),t.#t.forEach(t=>{(e=e.map(e=>`  ${e}`)).unshift(`▼ ${t}:`)}),e=["",...e],console.log(e.join("\n")))};static time=(e="default")=>t.#a.set(e,Date.now());static timeEnd=(e="default")=>t.#a.delete(e);static timeLog=(e="default")=>{const a=t.#a.get(e);a?t.log(`${e}: ${Date.now()-a}ms`):t.warn(`Timer "${e}" doesn’t exist`)};static warn(...e){t.#s<2||(e=e.map(e=>`⚠️ ${e}`),t.log(...e))}}class a{static escape(e){const t={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return e.replace(/[&<>"']/g,e=>t[e])}static get(e={},t="",s=void 0){Array.isArray(t)||(t=a.toPath(t));const o=t.reduce((e,t)=>Object(e)[t],e);return void 0===o?s:o}static merge(e,...t){if(null==e)return e;for(const s of t)if(null!=s)for(const t of Object.keys(s)){const o=s[t],r=e[t];switch(!0){case a.#o(o)&&a.#o(r):e[t]=a.merge(r,o);break;case o instanceof Map&&r instanceof Map:if(o.size>0)for(const[e,t]of o)r.set(e,t);break;case o instanceof Set&&r instanceof Set:if(o.size>0)for(const e of o)r.add(e);break;case o instanceof Map&&0===o.size&&void 0!==r:case o instanceof Set&&0===o.size&&void 0!==r:break;case void 0!==o:e[t]=o}}return e}static#o(e){if(null===e||"object"!=typeof e)return!1;const t=Object.getPrototypeOf(e);return null===t||t===Object.prototype}static omit(e={},t=[]){return Array.isArray(t)||(t=[t.toString()]),t.forEach(t=>a.unset(e,t)),e}static pick(e={},t=[]){Array.isArray(t)||(t=[t.toString()]);const a=Object.entries(e).filter(([e,a])=>t.includes(e));return Object.fromEntries(a)}static set(e,t,s){return Array.isArray(t)||(t=a.toPath(t)),t.slice(0,-1).reduce((e,a,s)=>Object(e[a])===e[a]?e[a]:e[a]=/^\d+$/.test(t[s+1])?[]:{},e)[t[t.length-1]]=s,e}static toPath(e){return e.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(e){const t={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,e=>t[e])}static unset(e={},t=""){Array.isArray(t)||(t=a.toPath(t));return t.reduce((e,a,s)=>s===t.length-1?(delete e[a],!0):Object(e)[a],e)}}class s{static parse(e){let t={};switch(typeof e){case"string":{const o=e.replace(/^\?/,"");if(!o)break;const r=Object.fromEntries(o.split("&").filter(Boolean).map(e=>{const[t="",a=""]=e.split("=",2);return[s.#r(t).replace(/\[([^\[\]]+)\]/g,".$1"),s.#r(a).replace(/\"/g,"")]}));Object.keys(r).forEach(e=>a.set(t,e,r[e]));break}case"object":switch(e){case null:break;default:{const s={};Object.keys(e).forEach(t=>a.set(s,t,e[t])),t=s;break}}break;case"undefined":t={}}return t}static stringify(e={}){if(!e||"object"!=typeof e)return"";const t=[];return Object.keys(e).forEach(a=>s.#c(e,a,t)),0===t.length?"":t.map(([e,t])=>`${s.#n(s.#i(e))}=${s.#n(t)}`).join("&")}static#c(e,t,o){const r=a.get(e,t);void 0!==r&&(null!==r?Array.isArray(r)?r.forEach((a,r)=>{void 0!==a&&s.#c(e,`${t}[${r}]`,o)}):s.#o(r)?Object.keys(r).forEach(a=>s.#c(e,`${t}.${a}`,o)):o.push([t,String(r)]):o.push([t,""]))}static#i(e){const[t,...s]=a.toPath(e);return s.reduce((e,t)=>/^\d+$/.test(t)?`${e}[${t}]`:`${e}.${t}`,t)}static#o(e){if(null===e||"object"!=typeof e||Array.isArray(e))return!1;const t=Object.getPrototypeOf(e);return null===t||t===Object.prototype}static#n(e){return encodeURIComponent(e)}static#r(e){return decodeURIComponent(e.replace(/\+/g," "))}}t.debug("☑️ $argument"),globalThis.$argument=s.parse(globalThis.$argument),globalThis.$argument.LogLevel&&(t.logLevel=globalThis.$argument.LogLevel),t.debug("✅ $argument",`$argument: ${JSON.stringify(globalThis.$argument)}`);const o={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function r(s={}){switch(e){case"Surge":s.policy&&a.set(s,"headers.X-Surge-Policy",s.policy),t.log("🚩 执行结束!",`🕛 ${(new Date).getTime()/1e3-$script.startTime} 秒`),$done(s);break;case"Loon":s.policy&&(s.node=s.policy),t.log("🚩 执行结束!",`🕛 ${(new Date-$script.startTime)/1e3} 秒`),$done(s);break;case"Stash":s.policy&&a.set(s,"headers.X-Stash-Selected-Proxy",encodeURI(s.policy)),t.log("🚩 执行结束!",`🕛 ${(new Date-$script.startTime)/1e3} 秒`),$done(s);break;case"Egern":case"Shadowrocket":t.log("🚩 执行结束!"),$done(s);break;case"Quantumult X":switch(s.policy&&a.set(s,"opts.policy",s.policy),typeof(s=a.pick(s,["status","url","headers","body","bodyBytes"])).status){case"number":s.status=`HTTP/1.1 ${s.status} ${o[s.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: 参数类型错误, status 必须为数字或字符串`)}s.body instanceof ArrayBuffer?(s.bodyBytes=s.body,s.body=void 0):ArrayBuffer.isView(s.body)?(s.bodyBytes=s.body.buffer.slice(s.body.byteOffset,s.body.byteLength+s.body.byteOffset),s.body=void 0):s.body&&(s.bodyBytes=void 0),t.log("🚩 执行结束!"),$done(s);break;case"Worker":default:t.log("🚩 执行结束!");break;case"Node.js":t.log("🚩 执行结束!"),process.exit(1)}}async function c(t,s={}){switch(typeof t){case"object":t={...s,...t};break;case"string":t={...s,url:t};break;default:throw new TypeError(`${Function.name}: 参数类型错误, resource 必须为对象或字符串`)}t.method||(t.method="GET",(t.body??t.bodyBytes)&&(t.method="POST")),delete t.headers?.Host,delete t.headers?.[":authority"],delete t.headers?.["Content-Length"],delete t.headers?.["content-length"];const r=t.method.toLocaleLowerCase();if(t.timeout||(t.timeout=5),t.timeout&&(t.timeout=Number.parseInt(t.timeout,10),t.timeout>500&&(t.timeout=Math.round(t.timeout/1e3))),t.timeout)switch(e){case"Loon":case"Quantumult X":case"Worker":case"Node.js":t.timeout=1e3*t.timeout}switch(e){case"Loon":case"Surge":case"Stash":case"Egern":case"Shadowrocket":if(t.policy)switch(e){case"Loon":t.node=t.policy;break;case"Stash":a.set(t,"headers.X-Stash-Selected-Proxy",encodeURI(t.policy));break;case"Shadowrocket":a.set(t,"headers.X-Surge-Proxy",t.policy)}switch("boolean"==typeof t.redirection&&(t["auto-redirect"]=t.redirection),t.bodyBytes&&!t.body&&(t.body=t.bodyBytes,t.bodyBytes=void 0),(t.headers?.Accept||t.headers?.accept)?.split(";")?.[0]){case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":case"application/vnd.apple.flatbuffer":case"application/grpc":case"application/grpc-web":case"application/grpc+proto":case"application/octet-stream":t["binary-mode"]=!0}return new Promise((e,a)=>{globalThis.$httpClient[r](t,(s,r,c)=>{s?a(s):(r.ok=/^2\d\d$/.test(r.status),r.statusCode=r.status,r.statusText=o[r.status],c&&(r.body=c,1==t["binary-mode"]&&(r.bodyBytes=c)),e(r))})});case"Quantumult X":return t.policy&&a.set(t,"opts.policy",t.policy),"boolean"==typeof t["auto-redirect"]&&a.set(t,"opts.redirection",t["auto-redirect"]),t.body instanceof ArrayBuffer?(t.bodyBytes=t.body,t.body=void 0):ArrayBuffer.isView(t.body)?(t.bodyBytes=t.body.buffer.slice(t.body.byteOffset,t.body.byteLength+t.body.byteOffset),t.body=void 0):t.body&&(t.bodyBytes=void 0),Promise.race([globalThis.$task.fetch(t).then(e=>{switch(e.ok=/^2\d\d$/.test(e.statusCode),e.status=e.statusCode,e.statusText=o[e.status],(e.headers?.["Content-Type"]??e.headers?.["content-type"])?.split(";")?.[0]){case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":case"application/vnd.apple.flatbuffer":case"application/grpc":case"application/grpc-web":case"application/grpc+proto":case"application/octet-stream":e.body=e.bodyBytes}return e.bodyBytes=void 0,e},e=>Promise.reject(e.error)),new Promise((e,a)=>{setTimeout(()=>{a(new Error(`${Function.name}: 请求超时, 请检查网络后重试`))},t.timeout)})]);default:{let a,s,o=!1;switch(e){case"Worker":case"Node.js":if("function"!=typeof globalThis.fetch)throw new Error(`${Function.name}: 当前运行环境不支持 Fetch API`);t.redirect=t.redirection?"follow":"manual",a=t,s=t.timeout,o=!0;break;default:{if("function"!=typeof globalThis.fetch||"function"!=typeof globalThis.Headers||"function"!=typeof globalThis.Request||"function"!=typeof globalThis.Response)throw new Error(`${Function.name}: 当前运行环境不支持 Fetch API`);const{url:e,bodyBytes:o,redirection:r,timeout:c,policy:n,"auto-redirect":i,"auto-cookie":l,opts:u,...d}=t;void 0!==o&&void 0===d.body&&(d.body=o),d.redirect=r?"follow":"manual",a={url:e,...d},s=1e3*t.timeout;break}}const{url:r,...c}=a,n=globalThis.fetch(r,c).then(async e=>{const t=await e.arrayBuffer();let a;try{a=e.headers.raw()}catch{a=Array.from(e.headers.entries()).reduce((e,[t,a])=>(e[t]=e[t]?[...e[t],a]:[a],e),{})}return{ok:e.ok??/^2\d\d$/.test(e.status),status:e.status,statusCode:e.status,statusText:e.statusText,body:new TextDecoder("utf-8").decode(t),bodyBytes:t,headers:Object.fromEntries(Object.entries(a).map(([e,t])=>[e,"set-cookie"!==e.toLowerCase()?t.toString():t]))}});return Promise.race([o?n.catch(e=>Promise.reject(e.message)):n,new Promise((e,t)=>{setTimeout(()=>{t(new Error(`${Function.name}: 请求超时, 请检查网络后重试`))},s)})])}}}class n{static data=null;static dataFile="box.dat";static nodeBackend=null;static#l=/^@(?<key>[^.]+)(?:\.(?<path>.*))?$/;static getItem(t,s=null){let o=s;switch(t.startsWith("@")){case!0:{const{key:e,path:s}=t.match(n.#l)?.groups;t=e;let r=n.getItem(t,{});"object"!=typeof r&&(r={}),o=a.get(r,s);try{o=JSON.parse(o)}catch{}break}default:switch(e){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":o=$persistentStore.read(t);break;case"Quantumult X":o=$prefs.valueForKey(t);break;case"Worker":n.data=n.data??{},o=n.data[t];break;case"Node.js":n.data=n.nodeBackend.load(n.dataFile),o=n.data?.[t];break;default:o=n.data?.[t]||null}try{o=JSON.parse(o)}catch{}}return o??s}static setItem(t=new String,s=new String){let o=!1;if("object"==typeof s)s=JSON.stringify(s);else s=String(s);switch(t.startsWith("@")){case!0:{const{key:e,path:r}=t.match(n.#l)?.groups;t=e;let c=n.getItem(t,{});"object"!=typeof c&&(c={}),a.set(c,r,s),o=n.setItem(t,c);break}default:switch(e){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":o=$persistentStore.write(s,t);break;case"Quantumult X":o=$prefs.setValueForKey(s,t);break;case"Worker":n.data=n.data??{},n.data[t]=s,o=!0;break;case"Node.js":n.data=n.nodeBackend.load(n.dataFile),n.data[t]=s,n.nodeBackend.write(n.dataFile,n.data),o=!0;break;default:o=n.data?.[t]||null}}return o}static removeItem(t){let s=!1;switch(t.startsWith("@")){case!0:{const{key:e,path:o}=t.match(n.#l)?.groups;t=e;let r=n.getItem(t);"object"!=typeof r&&(r={}),a.unset(r,o),s=n.setItem(t,r);break}default:switch(e){case"Surge":s=$persistentStore.write(null,t);break;case"Loon":case"Stash":case"Egern":case"Shadowrocket":default:s=!1;break;case"Quantumult X":s=$prefs.removeValueForKey(t);break;case"Worker":n.data=n.data??{},delete n.data[t],s=!0;break;case"Node.js":n.data=n.nodeBackend.load(n.dataFile),delete n.data[t],n.nodeBackend.write(n.dataFile,n.data),s=!0}}return s}static clear(){let t=!1;switch(e){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":default:t=!1;break;case"Quantumult X":t=$prefs.removeAllValues();break;case"Worker":n.data={},t=!0;break;case"Node.js":n.data=n.nodeBackend.load(n.dataFile),n.data={},n.nodeBackend.write(n.dataFile,n.data),t=!0}return t}}var i={Spotify:{Settings:{CountryCode:"US",Types:["Translate","External"],Languages:["AUTO","ZH"]}},Default:{Settings:{Type:"Translate",Types:["Official","Translate"],Languages:["EN","ZH"],CacheSize:50,LogLevel:"WARN"},Configs:{breakLine:{"text/xml":"&#x000A;","application/xml":"&#x000A;","text/vtt":"\n","application/vtt":"\n","text/json":"\n","application/json":"\n"}}}};function l(e,s,o){o?.Default?.Settings?.LogLevel&&(t.logLevel=o.Default.Settings.LogLevel),t.debug("☑️ getStorage"),s=[s].flat(Number.POSITIVE_INFINITY);const r={Settings:o?.Default?.Settings||{},Configs:o?.Default?.Configs||{},Caches:{}};t.debug("Default","Root.Settings类型: "+typeof r.Settings,`Root.Settings: ${JSON.stringify(r.Settings)}`);const c=n.getItem(e,{});switch(c&&(t.debug("☑️ PersistentStore","PersistentStore类型: "+typeof c,`PersistentStore内容: ${JSON.stringify(c||{})}`),s.forEach(e=>{"string"==typeof c?.[e]?.Settings&&(c[e].Settings=JSON.parse(c[e].Settings||"{}")),"string"==typeof c?.[e]?.Caches&&(c[e].Caches=JSON.parse(c[e].Caches||"{}"))}),c.LogLevel&&(t.logLevel=c.LogLevel),t.debug("✅ PersistentStore","Root.Settings类型: "+typeof r.Settings,`Root.Settings: ${JSON.stringify(r.Settings)}`)),s.forEach(e=>{a.merge(r.Configs,o?.[e]?.Configs),a.merge(r.Caches,c?.[e]?.Caches)}),$argument.Storage){case"Argument":case"$argument":s.forEach(e=>{a.merge(r.Settings,o?.[e]?.Settings,c?.[e]?.Settings)}),a.merge(r.Settings,$argument);break;case"BoxJs":case"boxjs":case"PersistentStore":case"$persistentStore":case void 0:default:s.forEach(e=>{a.merge(r.Settings,o?.[e]?.Settings)}),a.merge(r.Settings,$argument),s.forEach(e=>{a.merge(r.Settings,c?.[e]?.Settings)});break;case"database":s.forEach(e=>{a.merge(r.Settings,o?.[e]?.Settings)})}return r.Settings.LogLevel&&(t.logLevel=r.Settings.LogLevel),t.debug("✅ Merge","Root.Settings类型: "+typeof r.Settings,`Root.Settings: ${JSON.stringify(r.Settings)}`),u(r.Settings,(e,a)=>{if(t.debug("☑️ traverseObject",`${e}: ${typeof a}`,`${e}: ${JSON.stringify(a)}`),"string"==typeof a)switch(a){case"true":case"false":case"[]":a=JSON.parse(a);break;default:a=a.includes(",")?function(e){switch(typeof e){case"string":return e.split(",");case"number":case"boolean":return[e];default:return e||[]}}(a).map(e=>d(e)):d(a)}return a}),t.debug("✅ traverseObject","Root.Settings类型: "+typeof r.Settings,`Root.Settings: ${JSON.stringify(r.Settings)}`),t.debug("✅ getStorage"),r}function u(e,t){for(const a in e){const s=e[a];e[a]="object"==typeof s&&null!==s?u(s,t):t(a,s)}return e}function d(e){return/^\d+$/.test(e)&&(e=Number.parseInt(e,10)),e}let p;const g=new URL($request.url);t.info(`url: ${g.toJSON()}`);const f=g.pathname.split("/").filter(Boolean);t.info(`PATHs: ${f}`);const b=($request.headers?.["Content-Type"]??$request.headers?.["content-type"])?.split(";")?.[0];t.info(`FORMAT: ${b}`);
const __ext=(()=>{
const CACHE_VERSION = 2;
const NEGATIVE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

const NETEASE_HEADERS = {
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
function cleanTrackTitle(title = "") {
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
function stripAllSubtitles(title = "") {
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
function normalizeText(str = "") {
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
function buildSearchQueries(trackInfo = {}) {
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
function scoreCandidate(song = {}, trackInfo = {}) {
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
function parseSyncedLines(raw = "") {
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
function isCreditLine(text = "", timeMs = 0) {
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
function evaluateNeteaseLyric(ldata, targetLang = "ZH") {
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
async function fetchSpotifyTrackMeta(trackId, fetchFn) {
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
async function searchNeteaseSongs(keyword, fetchFn) {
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
async function resolveNeteaseTrack(trackInfo, fetchFn, targetLang = "ZH", budgetMs = 6500) {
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
function shouldReprobeCache(trackInfo, targetLang, now = Date.now()) {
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
function decideSubtype({ types = [], lrcVendor = "NeteaseMusic", externalTier = 0, isOfficial200 = false }) {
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

return{CACHE_VERSION,NEGATIVE_CACHE_TTL_MS,NETEASE_HEADERS,cleanTrackTitle,stripAllSubtitles,normalizeText,buildSearchQueries,scoreCandidate,parseSyncedLines,isCreditLine,evaluateNeteaseLyric,fetchSpotifyTrackMeta,searchNeteaseSongs,resolveNeteaseTrack,shouldReprobeCache,decideSubtype};
})();
(async()=>{const{Settings:a,Caches:s}=function(e,a,s){t.log("☑️ Set Environment Variables");const{Settings:o,Caches:r,Configs:c}=l(e,a,s);return Array.isArray(o?.Types)||(o.Types=o.Types?[o.Types]:[]),t.info("typeof Settings: "+typeof o,`Settings: ${JSON.stringify(o,null,2)}`),("object"!=typeof r?.Playlists||Array.isArray(r?.Playlists))&&(r.Playlists={}),r.Playlists.Master=new Map(JSON.parse(r?.Playlists?.Master||"[]")),r.Playlists.Subtitle=new Map(JSON.parse(r?.Playlists?.Subtitle||"[]")),"object"!=typeof r?.Subtitles&&(r.Subtitles=new Map(JSON.parse(r?.Subtitles||"[]"))),("object"!=typeof r?.Metadatas||Array.isArray(r?.Metadatas))&&(r.Metadatas={}),"object"!=typeof r?.Metadatas?.Tracks&&(r.Metadatas.Tracks=new Map(JSON.parse(r?.Metadatas?.Tracks||"[]"))),t.log("✅ Set Environment Variables"),{Settings:o,Caches:r,Configs:c}}("DualSubs","Spotify",i);t.logLevel=a.LogLevel;const o=g.searchParams.get("subtype")??a.Type,r=[g.searchParams.get("lang")?.toUpperCase?.()??a.Languages[0],(g.searchParams.get("tlang")??s?.tlang)?.toUpperCase?.()??a.Languages[1]];t.info(`Type: ${o}`,`Languages: ${r}`);let u={};switch($request.method){case"POST":case"PUT":case"PATCH":case"DELETE":switch(b){case void 0:case"application/x-www-form-urlencoded":case"text/plain":default:case"application/x-mpegURL":case"application/x-mpegurl":case"application/vnd.apple.mpegurl":case"audio/mpegurl":case"text/xml":case"text/html":case"text/plist":case"application/xml":case"application/plist":case"application/x-plist":case"text/vtt":case"application/vtt":case"text/json":case"application/json":break;case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":case"application/grpc":case"application/grpc+proto":case"application/octet-stream":{let t="Quantumult X"===e?new Uint8Array($request.bodyBytes??[]):$request.body??new Uint8Array;switch(b){case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":switch(g.pathname){case"/bootstrap/v1/bootstrap":case"/user-customization-service/v1/customize":delete $request.headers?.["If-None-Match"],delete $request.headers?.["if-none-match"]}}$request.body=t;break}}case"GET":if(g.pathname.startsWith("/color-lyrics/v2/track/")){const trackId=f?.[3];t.debug("trackId: "+trackId);const detectPromise=c({...$request,headers:{...($request.headers||{})},timeout:5});let trackInfo=s.Metadatas.Tracks.get(trackId);if(trackInfo&&!trackInfo.id)trackInfo.id=trackId;let needSave=!1;if(!trackInfo?.track){const fetchedMeta=await __ext.fetchSpotifyTrackMeta(trackId,c);if(fetchedMeta?.track){trackInfo={...(trackInfo||{}),...fetchedMeta};needSave=!0;}}const lrcVendor=a.LrcVendor||"NeteaseMusic";const targetLang=r[1]||"ZH";const useNeteaseProbe=a.Types.includes("External")&&(lrcVendor==="NeteaseMusic"||lrcVendor==="NeteaseMusicNodeJS");if(useNeteaseProbe&&trackInfo?.track&&__ext.shouldReprobeCache(trackInfo,targetLang)){const res=await __ext.resolveNeteaseTrack(trackInfo,c,targetLang);if(!res.hadError){trackInfo.v=__ext.CACHE_VERSION;trackInfo.checkedLang=targetLang;trackInfo.checkedAt=Date.now();trackInfo.externalTier=res.tier;trackInfo.hasExternalLyric=res.tier>0;if(res.tier>0&&res.songId){trackInfo.NeteaseMusic={id:res.songId};}else{delete trackInfo.NeteaseMusic;}needSave=!0;}else if(trackInfo.v!==__ext.CACHE_VERSION&&trackInfo.NeteaseMusic){delete trackInfo.NeteaseMusic;needSave=!0;}}if(needSave&&trackInfo?.track){trackInfo.id=trackId;s.Metadatas.Tracks.set(trackId,trackInfo);s.Metadatas.Tracks=Array.from(s.Metadatas.Tracks||[]).slice(-(a.CacheSize||100));n.setItem("@DualSubs.Spotify.Caches.Metadatas.Tracks",s.Metadatas.Tracks);}let isOfficial200=!1;try{const detectStatus=await detectPromise;isOfficial200=(detectStatus?.statusCode??detectStatus?.status)===200;}catch(err){t.debug("detectStatus.error: "+err);}const effectiveTier=trackInfo?.v===__ext.CACHE_VERSION?(trackInfo.externalTier??0):0;const subtype=__ext.decideSubtype({types:a.Types,lrcVendor,externalTier:effectiveTier,isOfficial200});if(subtype)g.searchParams.set("subtype",subtype);else g.searchParams.delete("subtype");}}$request.url=g.toString(),t.debug(`$request.url: ${$request.url}`)})().catch(e=>t.error(e)).finally(()=>{switch(typeof p){case"object":if(p.headers,p.headers,"Quantumult X"===e)p.status||(p.status="HTTP/1.1 200 OK"),delete p.headers?.["Content-Length"],delete p.headers?.["content-length"],delete p.headers?.["Transfer-Encoding"],r(p);else r({response:p});break;case"undefined":r($request);break;default:t.error("不合法的 $response 类型: "+typeof p)}});
