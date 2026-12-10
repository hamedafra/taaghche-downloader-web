(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))r(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function n(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(a){if(a.ep)return;a.ep=!0;const o=n(a);fetch(a.href,o)}})();function se(e){const t=e.replace(/\s+/g,""),n=new Uint8Array(t.length/2);for(let r=0;r<n.length;r++)n[r]=parseInt(t.slice(r*2,r*2+2),16);return n}function Yt(e){let t="";for(let n=0;n<e.length;n++)t+=e[n].toString(16).padStart(2,"0");return t}function pt(e){const t=String(e||"").replace(/\s+/g,"");if(!t)return new Uint8Array(0);if(typeof atob=="function"){const n=atob(t),r=new Uint8Array(n.length);for(let a=0;a<n.length;a++)r[a]=n.charCodeAt(a);return r}return new Uint8Array(Buffer.from(t,"base64"))}function An(e){const t=e.length*8,n=(56-(e.length+1)%64+64)%64,r=new Uint8Array(e.length+1+n+8);r.set(e),r[e.length]=128;const a=new DataView(r.buffer);a.setUint32(r.length-8,Math.floor(t/4294967296),!1),a.setUint32(r.length-4,t>>>0,!1);let o=1732584193,i=4023233417,l=2562383102,f=271733878,h=3285377520;const c=new Uint32Array(80),d=(g,x)=>(g<<x|g>>>32-x)>>>0;for(let g=0;g<r.length;g+=64){for(let v=0;v<16;v++)c[v]=a.getUint32(g+v*4,!1);for(let v=16;v<80;v++)c[v]=d(c[v-3]^c[v-8]^c[v-14]^c[v-16],1);let x=o,m=i,$=l,E=f,S=h;for(let v=0;v<80;v++){let k,U;v<20?(k=m&$|~m&E,U=1518500249):v<40?(k=m^$^E,U=1859775393):v<60?(k=m&$|m&E|$&E,U=2400959708):(k=m^$^E,U=3395469782);const C=d(x,5)+k+S+U+c[v]>>>0;S=E,E=$,$=d(m,30),m=x,x=C}o=o+x>>>0,i=i+m>>>0,l=l+$>>>0,f=f+E>>>0,h=h+S>>>0}const u=new Uint8Array(20),p=new DataView(u.buffer);return p.setUint32(0,o,!1),p.setUint32(4,i,!1),p.setUint32(8,l,!1),p.setUint32(12,f,!1),p.setUint32(16,h,!1),Yt(u)}async function Cn(e){const t=new TextEncoder().encode(e);if(typeof crypto<"u"&&crypto.subtle&&typeof crypto.subtle.digest=="function")try{const n=await crypto.subtle.digest("SHA-1",t);return Yt(new Uint8Array(n))}catch{}return An(t)}const Te=new Uint8Array([99,124,119,123,242,107,111,197,48,1,103,43,254,215,171,118,202,130,201,125,250,89,71,240,173,212,162,175,156,164,114,192,183,253,147,38,54,63,247,204,52,165,229,241,113,216,49,21,4,199,35,195,24,150,5,154,7,18,128,226,235,39,178,117,9,131,44,26,27,110,90,160,82,59,214,179,41,227,47,132,83,209,0,237,32,252,177,91,106,203,190,57,74,76,88,207,208,239,170,251,67,77,51,133,69,249,2,127,80,60,159,168,81,163,64,143,146,157,56,245,188,182,218,33,16,255,243,210,205,12,19,236,95,151,68,23,196,167,126,61,100,93,25,115,96,129,79,220,34,42,144,136,70,238,184,20,222,94,11,219,224,50,58,10,73,6,36,92,194,211,172,98,145,149,228,121,231,200,55,109,141,213,78,169,108,86,244,234,101,122,174,8,186,120,37,46,28,166,180,198,232,221,116,31,75,189,139,138,112,62,181,102,72,3,246,14,97,53,87,185,134,193,29,158,225,248,152,17,105,217,142,148,155,30,135,233,206,85,40,223,140,161,137,13,191,230,66,104,65,153,45,15,176,84,187,22]),H=new Uint8Array(256);for(let e=0;e<256;e++)H[Te[e]]=e;const Mn=new Uint8Array([1,2,4,8,16,32,64,128,27,54]);function Un(e){return(e<<1^(e&128?27:0))&255}function pe(e,t){let n=0,r=e,a=t;for(;a>0;)a&1&&(n^=r),r=Un(r),a>>>=1;return n}const Ie=new Uint32Array(256),Le=new Uint32Array(256),De=new Uint32Array(256),Pe=new Uint32Array(256);for(let e=0;e<256;e++){const t=H[e],n=pe(t,14),r=pe(t,11),a=pe(t,13),o=pe(t,9);Ie[e]=(n<<24|o<<16|a<<8|r)>>>0,Le[e]=(r<<24|n<<16|o<<8|a)>>>0,De[e]=(a<<24|r<<16|n<<8|o)>>>0,Pe[e]=(o<<24|a<<16|r<<8|n)>>>0}const Zt=new Uint32Array(256),Qt=new Uint32Array(256),en=new Uint32Array(256),tn=new Uint32Array(256);for(let e=0;e<256;e++){const t=pe(e,14),n=pe(e,11),r=pe(e,13),a=pe(e,9);Zt[e]=(t<<24|a<<16|r<<8|n)>>>0,Qt[e]=(n<<24|t<<16|a<<8|r)>>>0,en[e]=(r<<24|n<<16|t<<8|a)>>>0,tn[e]=(a<<24|r<<16|n<<8|t)>>>0}function nn(e){if(e.length!==16)throw new Error("AES-128 requires a 16-byte key");const t=new Uint32Array(44);for(let r=0;r<4;r++)t[r]=(e[r*4]<<24|e[r*4+1]<<16|e[r*4+2]<<8|e[r*4+3])>>>0;for(let r=4;r<44;r++){let a=t[r-1];(r&3)===0&&(a=(Te[a>>>16&255]<<24|Te[a>>>8&255]<<16|Te[a&255]<<8|Te[a>>>24&255])>>>0,a=(a^Mn[(r>>>2)-1]<<24)>>>0),t[r]=(t[r-4]^a)>>>0}const n=new Uint32Array(44);for(let r=0;r<4;r++)n[r]=t[40+r],n[40+r]=t[r];for(let r=1;r<10;r++){const a=(10-r)*4,o=r*4;for(let i=0;i<4;i++){const l=t[a+i];n[o+i]=(Zt[l>>>24&255]^Qt[l>>>16&255]^en[l>>>8&255]^tn[l&255])>>>0}}return n}function rn(e,t,n,r,a){t^=e[0],n^=e[1],r^=e[2],a^=e[3];let o,i,l,f;for(let p=4;p<40;p+=4)o=Ie[t>>>24&255]^Le[a>>>16&255]^De[r>>>8&255]^Pe[n&255]^e[p],i=Ie[n>>>24&255]^Le[t>>>16&255]^De[a>>>8&255]^Pe[r&255]^e[p+1],l=Ie[r>>>24&255]^Le[n>>>16&255]^De[t>>>8&255]^Pe[a&255]^e[p+2],f=Ie[a>>>24&255]^Le[r>>>16&255]^De[n>>>8&255]^Pe[t&255]^e[p+3],t=o,n=i,r=l,a=f;const h=((H[t>>>24&255]<<24|H[a>>>16&255]<<16|H[r>>>8&255]<<8|H[n&255])^e[40])>>>0,c=((H[n>>>24&255]<<24|H[t>>>16&255]<<16|H[a>>>8&255]<<8|H[r&255])^e[41])>>>0,d=((H[r>>>24&255]<<24|H[n>>>16&255]<<16|H[t>>>8&255]<<8|H[a&255])^e[42])>>>0,u=((H[a>>>24&255]<<24|H[r>>>16&255]<<16|H[n>>>8&255]<<8|H[t&255])^e[43])>>>0;return[h,c,d,u]}function Re(e,t){if(t.length===0||(t.length&15)!==0)throw new Error(`AES-ECB input length (${t.length}) must be a non-zero multiple of 16`);const n=nn(e),r=new Uint8Array(t.length),a=new DataView(t.buffer,t.byteOffset,t.byteLength),o=new DataView(r.buffer);for(let i=0;i<t.length;i+=16){const[l,f,h,c]=rn(n,a.getUint32(i,!1),a.getUint32(i+4,!1),a.getUint32(i+8,!1),a.getUint32(i+12,!1));o.setUint32(i,l,!1),o.setUint32(i+4,f,!1),o.setUint32(i+8,h,!1),o.setUint32(i+12,c,!1)}return r}function mt(e,t,n){if(t.length!==16)throw new Error("AES-CBC requires a 16-byte IV");if(n.length===0||(n.length&15)!==0)throw new Error(`AES-CBC input length (${n.length}) must be a non-zero multiple of 16`);const r=nn(e),a=new Uint8Array(n.length),o=new DataView(n.buffer,n.byteOffset,n.byteLength),i=new DataView(a.buffer),l=new DataView(t.buffer,t.byteOffset,16);let f=l.getUint32(0,!1),h=l.getUint32(4,!1),c=l.getUint32(8,!1),d=l.getUint32(12,!1);for(let u=0;u<n.length;u+=16){const p=o.getUint32(u,!1),g=o.getUint32(u+4,!1),x=o.getUint32(u+8,!1),m=o.getUint32(u+12,!1),[$,E,S,v]=rn(r,p,g,x,m);i.setUint32(u,($^f)>>>0,!1),i.setUint32(u+4,(E^h)>>>0,!1),i.setUint32(u+8,(S^c)>>>0,!1),i.setUint32(u+12,(v^d)>>>0,!1),f=p,h=g,c=x,d=m}return a}function At(e){if(!e||e.length===0||(e.length&15)!==0)return null;const t=e[e.length-1];if(t<1||t>16||t>e.length)return null;for(let n=e.length-t;n<e.length;n++)if(e[n]!==t)return null;return e.subarray(0,e.length-t)}function Je(e,t){return(e<<t|e>>>32-t)>>>0}function ue(e,t,n,r,a){e[t]=e[t]+e[n]>>>0,e[a]=Je(e[a]^e[t],16),e[r]=e[r]+e[a]>>>0,e[n]=Je(e[n]^e[r],12),e[t]=e[t]+e[n]>>>0,e[a]=Je(e[a]^e[t],8),e[r]=e[r]+e[a]>>>0,e[n]=Je(e[n]^e[r],7)}function Bn(e,t,n,r=0,a=0){if(e.length!==32||t.length!==8)throw new Error("ChaCha20 requires a 32-byte key and an 8-byte nonce");const o=new DataView(e.buffer,e.byteOffset,32),i=new DataView(t.buffer,t.byteOffset,8),l=new Uint32Array(16);l[0]=1634760805,l[1]=857760878,l[2]=2036477234,l[3]=1797285236;for(let u=0;u<8;u++)l[4+u]=o.getUint32(u*4,!0);l[12]=r>>>0,l[13]=a>>>0,l[14]=i.getUint32(0,!0),l[15]=i.getUint32(4,!0);const f=new Uint8Array(n.length),h=new Uint32Array(16),c=new Uint8Array(64),d=new DataView(c.buffer);for(let u=0;u<n.length;u+=64){h.set(l);for(let g=0;g<10;g++)ue(h,0,4,8,12),ue(h,1,5,9,13),ue(h,2,6,10,14),ue(h,3,7,11,15),ue(h,0,5,10,15),ue(h,1,6,11,12),ue(h,2,7,8,13),ue(h,3,4,9,14);for(let g=0;g<16;g++)d.setUint32(g*4,h[g]+l[g]>>>0,!0);const p=Math.min(64,n.length-u);for(let g=0;g<p;g++)f[u+g]=n[u+g]^c[g];l[12]=l[12]+1>>>0,l[12]===0&&(l[13]=l[13]+1>>>0)}return f}const re={ks:se("6db77e1243aaa628428b08fc0c0981fe20ccf3a803815ed371d1ab1374d78434b9e493f5b2b02862a2ac8ff3bb083266653067b520be1cb69db9f27b2bf33510"),h1:se("dbb6f452f4f9d382916188d852d33431"),iv1504:se("62e02cac036c656e767ef545a577725d"),reckey:se("e414a44ca793726dea18f79d1c90844e"),reciv:se("e681f1980b0038f38a1b1aa3811dbeb5"),t:{"!!":se("e1e5c0d20e243effaed28353b79a1776"),"!":se("9e06870900ca6da9199bea747f5f1ab2"),"!pdf":se("24fd23d8b333eb2f0c0d509133dcb244"),"":se("21402324255e262a5157455254595549")}};function Qe(e){return!e||e.length<5?!1:e[0]===80&&e[1]===75&&e[2]===3&&e[3]===4?"epub":e[0]===37&&e[1]===80&&e[2]===68&&e[3]===70&&e[4]===45?"pdf":null}function On(e){if(typeof e!="string"||!e.trim())return null;const t=pt(e);if(t.length===0||(t.length&15)!==0)return null;const n=mt(re.reckey,re.reciv,t);return At(n)}function Tn(e){if(!e||e.length<108)return null;const t=e.subarray(28,44),n=e.subarray(92,108),r=mt(re.h1,re.iv1504,n);return mt(t,re.iv1504,r)}function In(e){if(typeof e!="string"||!e||e.startsWith("!!"))return[];const t=[];if(e.startsWith("!")){const n=pt(e.slice(1));if(n.length!==16)return[];t.push(Re(re.t["!"],n)),t.push(Re(re.t["!pdf"],n))}else{const n=pt(e);if(n.length!==16)return[];t.push(Re(re.t[""],n))}return t}function Ln(e,t){if(!e||e.length===0||(e.length&15)!==0)return null;const n=Re(t,e);return At(n)}function Dn(e,t){if(!e||e.length===0||(e.length&15)!==0)return null;const n=Bn(re.ks.subarray(0,32),re.ks.subarray(40,48),e),r=Re(t,n);return At(r)}function Pn(e,t){try{const n=Ln(e,t);if(n&&Qe(n))return n}catch{}try{const n=Dn(e,t);if(n&&Qe(n))return n}catch{}return null}const vt="https://taaghche-downloader-proxy.taaghche-web.workers.dev",ve={session:"tq_web_session",settings:"tq_web_settings",categories:"tq_web_categories_v1"},Nn=1440*60*1e3;function Ct(){if(typeof window>"u")return!0;const e=window.location.hostname;return e==="localhost"||e==="127.0.0.1"||e==="[::1]"}function qe(e){const t=String(e||"").trim();return t?t.replace(/\/+$/,""):""}function be(){const e={proxyUrl:vt,embedCover:!0,theme:"auto",searchSort:0,browseOrder:null};try{const t=localStorage.getItem(ve.settings);if(!t)return e;const n=JSON.parse(t);return{...e,...n,proxyUrl:n.proxyUrl!==void 0?qe(n.proxyUrl):vt}}catch{return e}}function ze(e){const t={...be(),...e};return e.proxyUrl!==void 0&&(t.proxyUrl=qe(e.proxyUrl)),localStorage.setItem(ve.settings,JSON.stringify(t)),t}function rt(){if(typeof window<"u"){const e=new URLSearchParams(window.location.search),t=e.get("proxy");if(t){const n=qe(t);ze({proxyUrl:n}),e.delete("proxy");const r=e.toString();return window.history.replaceState({},"",window.location.pathname+(r?`?${r}`:"")+window.location.hash),n}}return be().proxyUrl||vt}function Mt(){return!Ct()&&!rt()}function an(){try{const e=localStorage.getItem(ve.session);if(!e)return null;const t=JSON.parse(e);return t&&t.session?t:null}catch{return null}}function Rn(e){localStorage.setItem(ve.session,JSON.stringify(e))}function at(){localStorage.removeItem(ve.session)}function Rt(e=!1){try{const t=localStorage.getItem(ve.categories);if(!t)return null;const n=JSON.parse(t);return!n||!Array.isArray(n.categories)||!e&&Date.now()-(n.savedAt||0)>Nn?null:n.categories}catch{return null}}function Hn(e){try{localStorage.setItem(ve.categories,JSON.stringify({savedAt:Date.now(),categories:e}))}catch{}}function Fn(){localStorage.removeItem(ve.categories)}const Ut="https://gw.taaghche.com",Ae="https://get.taaghche.com",Vn="https://img.taaghche.com",qn="110160240",He={PREVIEW:0,FULL:1,BORROW:2},$e={category:1,bookType:21,target:50},zn=[{id:null,label:"پیش‌فرض"},{id:1,label:"داغ‌ترین‌ها"},{id:2,label:"الفبایی"},{id:5,label:"تازه‌ها"},{id:7,label:"بیشترین دریافت"},{id:8,label:"ارزان‌ترین"},{id:11,label:"گران‌ترین"}],Wn=[{id:0,label:"مرتبط‌ترین"},{id:1,label:"پرفروش‌ترین"},{id:2,label:"کوتاه‌ترین"},{id:3,label:"ارزان‌ترین"},{id:4,label:"جدیدترین"},{id:5,label:"محبوب‌ترین"}],ke=[{key:"new",title:"کتاب‌های تازه",filters:{slug:"landing/کتاب-های-تازه"}},{key:"ebook",title:"کتاب‌های الکترونیکی",filters:{list:[{type:21,value:0},{type:50,value:0}]}},{key:"infinity",title:"بی‌نهایت پیشنهادی",filters:{list:[{type:20,value:7769},{type:50,value:2}]}},{key:"free",title:"کتاب‌های رایگان",filters:{slug:"category/کتاب-رایگان"}}],et=[{key:"text",title:"کتاب الکترونیکی",type:"text",bookmarked:!1,borrowed:!1},{key:"subscriptions",title:"اشتراک بی‌نهایت",type:null,bookmarked:!1,borrowed:!0},{key:"bookmarks",title:"نشان‌شده‌ها",type:null,bookmarked:!0,borrowed:!1},{key:"audio",title:"کتاب صوتی",type:"audio",bookmarked:!1,borrowed:!1}],xt=24;function Bt(e,t=!1){return`${Vn}/${t?"audio":"front"}Cover/${e}.jpg`}function _n(e){const t={"X-App-Name":"android-taaghche","X-App-Version":"1015","X-App-Version-Name":"10.1.5","X-Platform":"mobile"};return e&&(t.Session=e),t}function Ot(e,t){const n=t!==void 0?t:rt();return n?`${n}?url=${encodeURIComponent(e)}`:e}class ce extends Error{constructor(t,{status:n=0,isCors:r=!1,authExpired:a=!1,data:o=null}={}){super(t),this.name="ApiError",this.status=n,this.isCors=r,this.authExpired=a,this.data=o}}async function de(e,{method:t="GET",body:n=null,session:r=null,signal:a=null,overrideProxy:o}={}){const i=_n(r),l={method:t,headers:i,signal:a};n!==null&&(i["Content-Type"]="application/json; charset=UTF-8",l.body=JSON.stringify(n));const f=Ot(e,o);let h;try{h=await fetch(f,l)}catch(u){if(u?.name==="AbortError")throw u;const g=!(o!==void 0?o:rt())&&!Ct();throw new ce(g?"درخواست به‌خاطر محدودیت CORS مسدود شد. لطفاً در تنظیمات آدرس Cloudflare Worker را وارد کنید.":"خطا در اتصال به سرور طاقچه. اتصال اینترنت یا آدرس پراکسی را بررسی کنید.",{isCors:g})}let c=null;const d=await h.text();try{c=d?JSON.parse(d):null}catch{c=null}if(h.status===401){const u=c&&(c.message||c.errorMessage)||"نشست کاربری منقضی شده است. دوباره وارد شوید.";throw new ce(u,{status:401,authExpired:!0,data:c})}if(!h.ok){const u=c&&(c.message||c.errorMessage)||`خطای سرور (HTTP ${h.status})`;throw new ce(u,{status:h.status,data:c})}if(c===null)throw new ce("پاسخ خالی از سرور دریافت شد.",{status:h.status});return c}async function jn(e,t){const n={contact:e.trim(),password:await Cn(t),plainPassword:t},r=await de(`${Ut}/v4/auth/login-with-password`,{method:"POST",body:n}),a=r?.sessionInfo;if(!a||!a.session)throw new ce(r?.message||r?.errorMessage||"ورود ناموفق بود. نام کاربری یا رمز عبور را بررسی کنید.");return{session:a.session,account_id:r.account?.id??null,user:r.user||null,expiration:a.expirationDate||null}}async function Gn(e,t=0,n=null,r=null){const a=new URLSearchParams;return a.set("term",e),t!=null&&a.set("sort",String(t)),n&&a.set("offset",String(n)),de(`${Ae}/v3/search?${a.toString()}`,{signal:r})}async function Xn(e,t="0-0-16-16",n=null,r=null){const a=new URLSearchParams;return a.set("filters",JSON.stringify(e)),a.set("offset",t||"0-0-16-16"),a.set("trackingData",qn),n!=null&&a.set("order",String(n)),de(`${Ae}/v2/everything?${a.toString()}`,{signal:r})}async function Jn(e=null){return de(`${Ae}/v2/categories`,{signal:e})}async function Kn(e,t=null){return de(`${Ae}/v2/book/${encodeURIComponent(e)}`,{signal:t})}async function Yn(e){const t=await de(`${Ae}/v2/categories`,{overrideProxy:e});return Array.isArray(t?.categories)?t.categories.length:0}async function Zn(e,t=0,n=xt,r=et[0],a=null){const o={start:t,size:n,type:r.type,bookmarked:r.bookmarked,borrowed:r.borrowed};return de(`${Ut}/mybook/PostSslService.svc/v2/GetMyLibrary`,{method:"POST",body:o,session:e,signal:a})}async function Qn(e,t=null){return!e||e.length===0?[]:de(`${Ae}/v2/book/list`,{method:"POST",body:e,signal:t})}async function er(e,t,n=He.BORROW,r=null){const a={bookId:Number(t),foreign:!1,fromHiddenShelf:!1,refId:"Library",suppressIab:!1,themeId:2,type:n,session:""},o=await de(`${Ut}/mybook/v2/order/book`,{method:"POST",body:a,session:e,signal:r});if(o?.error||o?.status===1)throw new ce(o?.message||o?.errorMessage||`خطا در سفارش کتاب (${o?.status})`);let i="",l=o.message||o.errorMessage||"";for(const f of o?.systemNotifications||[]){const h=f?.additionalData;if(typeof h=="string"&&h.startsWith("{"))try{const c=JSON.parse(h);if(c&&c.indexData!==void 0&&c.indexData!==null){i=String(c.indexData);continue}!l&&(c?.message||c?.text)&&(l=String(c.message||c.text))}catch{}else!l&&typeof h=="string"&&h.trim()&&(l=h.trim());!l&&(f?.message||f?.title)&&(l=String(f.message||f.title))}return{id:o.id,downloadUrl:o.downloadUrl||null,filePath:o.filePath||null,key:o.key||"",paymentUrl:o.paymentUrl||null,serverMessage:l,type:o.type,orderType:n,isSubscription:o.isSubscription,indexData:i}}async function tr(e,{onProgress:t,signal:n}={}){const r=Ot(e);let a;try{a=await fetch(r,{method:"GET",signal:n})}catch(d){throw d?.name==="AbortError"?d:new ce("دانلود فایل با خطای شبکه یا CORS مواجه شد. در تنظیمات از Cloudflare Worker استفاده کنید.")}if(!a.ok)throw new ce(`خطا در دانلود فایل (HTTP ${a.status})`,{status:a.status});const o=Number(a.headers.get("content-length"))||0;if(!a.body||typeof a.body.getReader!="function"){const d=new Uint8Array(await a.arrayBuffer());return t?.(d.length,o||d.length),d}const i=a.body.getReader(),l=[];let f=0;for(;;){const{done:d,value:u}=await i.read();if(d)break;l.push(u),f+=u.length,t?.(f,o)}const h=new Uint8Array(f);let c=0;for(const d of l)h.set(d,c),c+=d.length;return h}async function nr(e,t=null){if(!e)return null;try{const n=await fetch(Ot(e),{method:"GET",signal:t});return n.ok?new Uint8Array(await n.arrayBuffer()):null}catch{return null}}const rr=["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"];function z(e){return String(e??"").replace(/\d/g,t=>rr[Number(t)])}function ar(e){const t=Number(e);if(!Number.isFinite(t))return"";const n=t<0?"-":"",r=Math.trunc(Math.abs(t)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"٬");return n+z(r)}function bt(e){if(e==null||e==="")return"";const t=Number(e);return Number.isFinite(t)?t<=0?"رایگان":`${ar(t)} تومان`:""}function Ke(e){const t=Number(e);return!Number.isFinite(t)||t<=0?"":t>=1024*1024?`${z((t/(1024*1024)).toFixed(1))} مگابایت`:`${z(Math.max(1,Math.round(t/1024)))} کیلوبایت`}function or(e){const t=Number(e);if(!Number.isFinite(t)||t<=0)return"";const n=Math.floor(t/3600),r=Math.floor(t%3600/60);return n>0?`${z(n)} ساعت و ${z(r)} دقیقه`:`${z(r)} دقیقه`}const sr={2:"مترجم",3:"ویراستار",4:"گوینده"};function on(e,t=3){if(!Array.isArray(e))return"";const n=[];for(let r=0;r<e.length;r++){if(r>=t){n.push(`+${z(e.length-t)}`);break}const a=e[r],o=`${a?.firstName||""} ${a?.lastName||""}`.replace(/\s+/g," ").trim();if(!o)continue;const i=sr[a?.type];n.push(i?`${o} (${i})`:o)}return n.join(" · ")}function le(e){return!!(e&&(e.type==="Audio"||e.bookType==="Audio"||e.productClass===2))}const Tt=new Set([2,4]);function ir(e){return Array.isArray(e?.files)&&e.files.some(t=>Tt.has(t?.type))}function lr(e){const t=(e?.files||[]).find(n=>Tt.has(n?.type));return t?t.type:null}function sn(e){const t=e?.files||[],n=le(e)?6:e?.hasEpub?3:1,r=t.find(o=>o?.type===n);if(r)return{type:r.type,size:r.size||0};const a=t.find(o=>!Tt.has(o?.type)&&o?.type!==12);return a?{type:a.type,size:a.size||0}:{type:null,size:0}}function ln(e){if(le(e))return"صوتی";const t=[];return e?.hasEpub&&t.push("EPUB"),e?.hasPdf&&t.push("PDF"),t.length?t.join(" · "):"کتاب"}function cn(e){if(!e)return[];if(le(e))return[];const t=[],n=Number(e.price)||0;return e.subscriptionAvailable&&t.push({kind:"borrow",label:"دریافت رایگان از بی‌نهایت",orderType:He.BORROW,primary:!0}),t.push({kind:"full",label:n<=0?"دریافت رایگان کتاب":"دانلود / خرید کتاب",orderType:He.FULL,primary:!e.subscriptionAvailable}),ir(e)&&t.push({kind:"preview",label:"دانلود نمونه‌ی رایگان",orderType:He.PREVIEW,primary:!1}),t}function tt(e){if(!e||typeof e!="object")return null;const t=e.id??e.bookId??e.book;if(!t)return null;const n=le(e),r=a=>a!=null&&a!==""&&Number.isFinite(Number(a))?Number(a):null;return{id:Number(t),title:e.title||e.name||`کتاب ${t}`,subtitle:e.subtitle||"",author:on(e.authors),authors:Array.isArray(e.authors)?e.authors:[],publisher:e.publisher||"",cover:e.coverUri||Bt(t,n),price:r(e.price),beforeOff:r(e.beforeOffPrice),offText:e.offText||"",rating:r(e.rating),rateCounts:r(e.rateCounts),pages:r(e.numberOfPages),subscription:!!e.subscriptionAvailable,hasEpub:!!e.hasEpub,hasPdf:!!e.hasPdf,audio:n,status:e.status||null,raw:e}}function cr(e){const t=e?.tabItems||{};return{items:(t.items||[]).map(tt).filter(Boolean),hasMore:t.hasMore===!0,nextOffset:t.nextOffset||null}}function dr(e){if(!e||typeof e!="object")return{items:[],boxes:[],hasMore:!1,nextOffset:null};const t=(e.bookList?.books||[]).map(tt).filter(Boolean),n=[];for(const r of e.boxes||[]){const a=(r?.bookData?.books||[]).map(tt).filter(Boolean);a.length>0&&n.push({title:r.title||"",items:a})}return{items:t,boxes:n,hasMore:e.hasMore===!0,nextOffset:e.nextOffset||null,title:e.title||""}}const fr=["آ","ا","أ","إ","ب","پ","ت","ث","ج","چ","ح","خ","د","ذ","ر","ز","ژ","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ک","ك","گ","ل","م","ن","و","ؤ","ه","ة","ی","ي","ئ"],dn=new Map(fr.map((e,t)=>[e,String.fromCharCode(65+t)]));dn.set("‌"," ");function ur(e){let t="";for(const n of String(e||""))t+=dn.get(n)||n;return t}function dt(e){if(!Array.isArray(e))return[];const t=new Map;for(const r of e){if(!r||!r.id||!r.title||!r.slug||r.shouldUnlink===!0||r.parent===null||r.parent===void 0)continue;const a=t.get(r.parent)||[];a.push(r),t.set(r.parent,a)}const n=(r,a)=>{const o=t.get(r);if(!o)return[];const i=[];for(const l of o)a.has(l.id)||(a.add(l.id),i.push({id:l.id,title:l.title,slug:l.slug,children:n(l.id,a),_sort:ur(l.title)}));return i.sort((l,f)=>l._sort===f._sort?l.id-f.id:l._sort<f._sort?-1:1),i};return n(0,new Set)}function hr(e,t,n,r=!1){const a=h=>String(h||"").replace(/[\\/:*?"<>|\u0000-\u001f]/g," ").replace(/\s+/g," ").trim(),o=a(e)||"book",i=a(t),l=i?`${o} - ${i}`:o,f=r?" (نمونه)":"";return`${l.slice(0,140)}${f}.${n}`}function gr(e){if(!e||typeof e!="string")return[];const t=document.createElement("div");return t.innerHTML=e.replace(/<br\s*\/?>/gi,`
`).replace(/<\/(p|div|li|h[1-6])>/gi,`

`),(t.textContent||t.innerText||"").replace(/\r/g,"").split(/\n{2,}/).map(r=>r.replace(/[ \t]+/g," ").trim()).filter(Boolean)}var D=Uint8Array,Y=Uint16Array,It=Int32Array,ot=new D([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),st=new D([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),yt=new D([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),fn=function(e,t){for(var n=new Y(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var a=new It(n[30]),r=1;r<30;++r)for(var o=n[r];o<n[r+1];++o)a[o]=o-n[r]<<5|r;return{b:n,r:a}},un=fn(ot,2),hn=un.b,wt=un.r;hn[28]=258,wt[258]=28;var gn=fn(st,0),pr=gn.b,Ht=gn.r,$t=new Y(32768);for(var B=0;B<32768;++B){var he=(B&43690)>>1|(B&21845)<<1;he=(he&52428)>>2|(he&13107)<<2,he=(he&61680)>>4|(he&3855)<<4,$t[B]=((he&65280)>>8|(he&255)<<8)>>1}var ae=(function(e,t,n){for(var r=e.length,a=0,o=new Y(t);a<r;++a)e[a]&&++o[e[a]-1];var i=new Y(t);for(a=1;a<t;++a)i[a]=i[a-1]+o[a-1]<<1;var l;if(n){l=new Y(1<<t);var f=15-t;for(a=0;a<r;++a)if(e[a])for(var h=a<<4|e[a],c=t-e[a],d=i[e[a]-1]++<<c,u=d|(1<<c)-1;d<=u;++d)l[$t[d]>>f]=h}else for(l=new Y(r),a=0;a<r;++a)e[a]&&(l[a]=$t[i[e[a]-1]++]>>15-e[a]);return l}),me=new D(288);for(var B=0;B<144;++B)me[B]=8;for(var B=144;B<256;++B)me[B]=9;for(var B=256;B<280;++B)me[B]=7;for(var B=280;B<288;++B)me[B]=8;var We=new D(32);for(var B=0;B<32;++B)We[B]=5;var mr=ae(me,9,0),vr=ae(me,9,1),xr=ae(We,5,0),br=ae(We,5,1),ft=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},ee=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},ut=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},Lt=function(e){return(e+7)/8|0},_e=function(e,t,n){return(t==null||t<0)&&(t=0),(n==null||n>e.length)&&(n=e.length),new D(e.subarray(t,n))},yr=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],F=function(e,t,n){var r=new Error(t||yr[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,F),!n)throw r;return r},wr=function(e,t,n,r){var a=e.length,o=r?r.length:0,i=a*8,l=!n,f=t.i,h=l||f!=2,c=t.f||0,d=t.p||0,u=t.b||0,p=t.l,g=t.d,x=t.m,m=t.n;if(!a||c&&!p)return l?new D(0):n.subarray(0,t.b||0);l&&(n=new D(a*3));var $=function(Me){var Ue=n.length;if(Me>Ue){var Xe=new D(Math.max(Ue*2,Me));Xe.set(n),n=Xe}};do{if(!p){c=ee(e,d,1);var E=ee(e,d+1,3);if(d+=3,E)if(E==1)p=vr,g=br,x=9,m=5;else if(E==2){var U=ee(e,d,31)+257,C=ee(e,d+10,15)+4,y=U+ee(e,d+5,31)+1;d+=14;for(var P=new D(y),w=new D(19),T=0;T<C;++T)w[yt[T]]=ee(e,d+T*3,7);d+=C*3;for(var W=ft(w),fe=(1<<W)-1,X=ae(w,W,1),T=0;T<y;){var _=X[ee(e,d,fe)];d+=_&15;var S=_>>4;if(S<16)P[T++]=S;else{var V=0,I=0;for(S==16?(I=3+ee(e,d,3),d+=2,V=P[T-1]):S==17?(I=3+ee(e,d,7),d+=3):S==18&&(I=11+ee(e,d,127),d+=7);I--;)P[T++]=V}}var j=P.subarray(0,U),q=P.subarray(U);x=ft(j),m=ft(q),p=ae(j,x,1),g=ae(q,m,1)}else F(1);else{var S=Lt(d)+4,v=e[S-4]|e[S-3]<<8,k=S+v;if(k>a){F(0);break}h&&$(u+v),n.set(e.subarray(S,Math.min(k,S+n.length-u)),u),t.b=u+=v,t.p=d=k*8,t.f=c;continue}if(d>i){F(0);break}}h&&$(u+131072);for(var Ce=(1<<x)-1,Z=(1<<m)-1,oe=d;;oe=d){var V=p[ut(e,d)&Ce],J=V>>4;if(d+=V&15,d>i){F(0);break}if(V||F(2),J<256)n[u++]=J;else if(J==256){oe=d,p=null;break}else{var K=J-254;if(J>264){var T=J-257,L=ot[T];K=ee(e,d,(1<<L)-1)+hn[T],d+=L}var te=g[ut(e,d)&Z],ye=te>>4;te||F(3),d+=te&15;var q=pr[ye];if(ye>3){var L=st[ye];q+=ut(e,d)&(1<<L)-1,d+=L}if(d>i){F(0);break}h&&$(u+131072);var we=u+K;if(u<q){var je=o-q,Ge=Math.min(q,we);for(je+u<0&&F(3);u<Ge;++u)n[u]=r[je+u]}for(;u<we;++u)n[u]=n[u-q]}}t.l=p,t.p=oe,t.b=u,t.f=c,p&&(c=1,t.m=x,t.d=g,t.n=m)}while(!c&&(h||u<n.length));return u!=n.length&&l?_e(n,0,u):n.subarray(0,u)},ie=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>8},Be=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>8,e[r+2]|=n>>16},ht=function(e,t){for(var n=[],r=0;r<e.length;++r)e[r]&&n.push({s:r,f:e[r]});var a=n.length,o=n.slice();if(a<=1){var i=a&&n[0].s,l=new D(i+1);return l[i]=1,{t:l,l:1}}n.sort(function(U,C){return U.f-C.f}),n.push({s:-1,f:25001});var f=n[0],h=n[1],c=0,d=1,u=2;for(n[0]={s:-1,f:f.f+h.f,l:f,r:h};d!=a-1;)f=n[n[c].f<n[u].f?c++:u++],h=n[c!=d&&n[c].f<n[u].f?c++:u++],n[d++]={s:-1,f:f.f+h.f,l:f,r:h};for(var p=o[0].s,r=1;r<a;++r)o[r].s>p&&(p=o[r].s);var g=new Y(p+1),x=kt(n[d-1],g,0);if(x>t){var r=0,m=0,$=x-t,E=1<<$;for(o.sort(function(C,y){return g[y.s]-g[C.s]||C.f-y.f});r<a;++r){var S=o[r].s;if(g[S]>t)m+=E-(1<<x-g[S]),g[S]=t;else break}for(m>>=$;m>0;){var v=o[r].s;g[v]<t?m-=1<<t-g[v]++-1:++r}for(;r>=0&&m;--r){var k=o[r].s;g[k]==t&&(--g[k],++m)}x=t}return{t:new D(g),l:x}},kt=function(e,t,n){return e.s==-1?Math.max(kt(e.l,t,n+1),kt(e.r,t,n+1)):t[e.s]=n},Ft=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new Y(++t),r=0,a=e[0],o=1,i=function(f){n[r++]=f},l=1;l<=t;++l)if(e[l]==a&&l!=t)++o;else{if(!a&&o>2){for(;o>138;o-=138)i(32754);o>2&&(i(o>10?o-11<<5|28690:o-3<<5|12305),o=0)}else if(o>3){for(i(a),--o;o>6;o-=6)i(8304);o>2&&(i(o-3<<5|8208),o=0)}for(;o--;)i(a);o=1,a=e[l]}return{c:n.subarray(0,r),n:t}},Oe=function(e,t){for(var n=0,r=0;r<t.length;++r)n+=e[r]*t[r];return n},pn=function(e,t,n){var r=n.length,a=Lt(t+2);e[a]=r,e[a+1]=r>>8,e[a+2]=e[a]^255,e[a+3]=e[a+1]^255;for(var o=0;o<r;++o)e[a+o+4]=n[o];return(a+4+r)*8},Vt=function(e,t,n,r,a,o,i,l,f,h,c){ie(t,c++,n),++a[256];for(var d=ht(a,15),u=d.t,p=d.l,g=ht(o,15),x=g.t,m=g.l,$=Ft(u),E=$.c,S=$.n,v=Ft(x),k=v.c,U=v.n,C=new Y(19),y=0;y<E.length;++y)++C[E[y]&31];for(var y=0;y<k.length;++y)++C[k[y]&31];for(var P=ht(C,7),w=P.t,T=P.l,W=19;W>4&&!w[yt[W-1]];--W);var fe=h+5<<3,X=Oe(a,me)+Oe(o,We)+i,_=Oe(a,u)+Oe(o,x)+i+14+3*W+Oe(C,w)+2*C[16]+3*C[17]+7*C[18];if(f>=0&&fe<=X&&fe<=_)return pn(t,c,e.subarray(f,f+h));var V,I,j,q;if(ie(t,c,1+(_<X)),c+=2,_<X){V=ae(u,p,0),I=u,j=ae(x,m,0),q=x;var Ce=ae(w,T,0);ie(t,c,S-257),ie(t,c+5,U-1),ie(t,c+10,W-4),c+=14;for(var y=0;y<W;++y)ie(t,c+3*y,w[yt[y]]);c+=3*W;for(var Z=[E,k],oe=0;oe<2;++oe)for(var J=Z[oe],y=0;y<J.length;++y){var K=J[y]&31;ie(t,c,Ce[K]),c+=w[K],K>15&&(ie(t,c,J[y]>>5&127),c+=J[y]>>12)}}else V=mr,I=me,j=xr,q=We;for(var y=0;y<l;++y){var L=r[y];if(L>255){var K=L>>18&31;Be(t,c,V[K+257]),c+=I[K+257],K>7&&(ie(t,c,L>>23&31),c+=ot[K]);var te=L&31;Be(t,c,j[te]),c+=q[te],te>3&&(Be(t,c,L>>5&8191),c+=st[te])}else Be(t,c,V[L]),c+=I[L]}return Be(t,c,V[256]),c+I[256]},$r=new It([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),kr=new D(0),Er=function(e,t,n,r,a,o){var i=o.z==null?e.length:o.z,l=new D(r+i+5*(1+Math.ceil(i/7e3))+a),f=l.subarray(r,l.length-a),h=o.l,c=(o.r||0)&7,d=o.w||0;if(t){c&&(f[0]=o.r>>3);for(var u=$r[t-1],p=u>>13,g=u&8191,x=(1<<n)-1,m=o.p||new Y(32768),$=o.h||new Y(x+1),E=Math.ceil(n/3),S=2*E,v=function(ct){return(e[ct]^e[ct+1]<<E^e[ct+2]<<S)&x},k=new It(25e3),U=new Y(288),C=new Y(32),y=0,P=0,w=o.i||0,T=0,W=d;w+2<i;++w){var fe=v(w),X=w&32767,_=$[fe];if(m[X]=_,$[fe]=X,d<=w){var V=i-w;if((y>7e3||T>24576)&&(V>423||!h)){c=Vt(e,f,0,k,U,C,P,T,W,w-W,c),T=y=P=0,W=w;for(var I=0;I<286;++I)U[I]=0;for(var I=0;I<30;++I)C[I]=0}var j=2,q=0,Ce=g,Z=X-_&32767;if(V>2&&fe==v(w-Z))for(var oe=Math.min(p,V)-1,J=Math.min(32767,w),K=Math.min(258,V);Z<=J&&--Ce&&X!=_;){if(e[w+j]==e[w+j-Z]){for(var L=0;L<K&&e[w+L]==e[w+L-Z];++L);if(L>j){if(j=L,q=Z,L>oe)break;for(var te=Math.min(Z,L-2),ye=0,I=0;I<te;++I){var we=w-Z+I&32767,je=m[we],Ge=we-je&32767;Ge>ye&&(ye=Ge,_=we)}}}X=_,_=m[X],Z+=X-_&32767}if(q){k[T++]=268435456|wt[j]<<18|Ht[q];var Me=wt[j]&31,Ue=Ht[q]&31;P+=ot[Me]+st[Ue],++U[257+Me],++C[Ue],d=w+j,++y}else k[T++]=e[w],++U[e[w]]}}for(w=Math.max(w,d);w<i;++w)k[T++]=e[w],++U[e[w]];c=Vt(e,f,h,k,U,C,P,T,W,w-W,c),h||(o.r=c&7|f[c/8|0]<<3,c-=7,o.h=$,o.p=m,o.i=w)}else{for(var Xe=Math.max(i,d+h),w=d;w<Xe;w+=65535){var lt=w+65535;lt>=i&&(f[c/8|0]=h,lt=i),c=pn(f,c+1,e.subarray(w,lt))}o.i=i}return _e(l,0,r+Lt(c)+a)},Sr=(function(){for(var e=new Int32Array(256),t=0;t<256;++t){for(var n=t,r=9;--r;)n=(n&1&&-306674912)^n>>>1;e[t]=n}return e})(),Ar=function(){var e=-1;return{p:function(t){for(var n=e,r=0;r<t.length;++r)n=Sr[n&255^t[r]]^n>>>8;e=n},d:function(){return~e}}},Cr=function(e,t,n,r,a){if(!a&&(a={l:1},t.dictionary)){var o=t.dictionary.subarray(-32768),i=new D(o.length+e.length);i.set(o),i.set(e,o.length),e=i,a.w=o.length}return Er(e,t.level==null?6:t.level,t.mem==null?a.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+t.mem,n,r,a)},Dt=function(e,t){var n={};for(var r in e)n[r]=e[r];for(var r in t)n[r]=t[r];return n},ne=function(e,t){return e[t]|e[t+1]<<8},Q=function(e,t){return(e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24)>>>0},Fe=function(e,t){return Q(e,t)+Q(e,t+4)*4294967296},R=function(e,t,n){for(;n;++t)e[t]=n,n>>>=8},ge=function(e,t,n){for(;n;++t)n-=e[t]=n%256,n/=256};function Mr(e,t){return Cr(e,t||{},0,0)}function Ur(e,t){return wr(e,{i:2},t&&t.out,t&&t.dictionary)}var mn=function(e,t,n,r){for(var a in e){var o=e[a],i=t+a,l=r;Array.isArray(o)&&(l=Dt(r,o[1]),o=o[0]),ArrayBuffer.isView(o)?n[i]=[o,l]:(n[i+="/"]=[new D(0),l],mn(o,i,n,r))}},qt=typeof TextEncoder<"u"&&new TextEncoder,Et=typeof TextDecoder<"u"&&new TextDecoder,Br=0;try{Et.decode(kr,{stream:!0}),Br=1}catch{}var Or=function(e){for(var t="",n=0;;){var r=e[n++],a=(r>127)+(r>223)+(r>239);if(n+a>e.length)return{s:t,r:_e(e,n-1)};a?a==3?(r=((r&15)<<18|(e[n++]&63)<<12|(e[n++]&63)<<6|e[n++]&63)-65536,t+=String.fromCharCode(55296|r>>10,56320|r&1023)):a&1?t+=String.fromCharCode((r&31)<<6|e[n++]&63):t+=String.fromCharCode((r&15)<<12|(e[n++]&63)<<6|e[n++]&63):t+=String.fromCharCode(r)}};function zt(e,t){var n;if(qt)return qt.encode(e);for(var r=e.length,a=new D(e.length+(e.length>>1)),o=0,i=function(h){a[o++]=h},n=0;n<r;++n){if(o+5>a.length){var l=new D(o+8+(r-n<<1));l.set(a),a=l}var f=e.charCodeAt(n);f<128||t?i(f):f<2048?(i(192|f>>6),i(128|f&63)):f>55295&&f<57344?(f=65536+((f&1023)<<10)|e.charCodeAt(++n)&1023,i(240|f>>18),i(128|f>>12&63),i(128|f>>6&63),i(128|f&63)):(i(224|f>>12),i(128|f>>6&63),i(128|f&63))}return _e(a,0,o)}function Wt(e,t){if(t){for(var n="",r=0;r<e.length;r+=16384)n+=String.fromCharCode.apply(null,e.subarray(r,r+16384));return n}else{if(Et)return Et.decode(e);var a=Or(e),o=a.s,n=a.r;return n.length&&F(8),o}}var Tr=function(e,t){return t+30+ne(e,t+26)+ne(e,t+28)},Ir=function(e,t,n){return t?Wt(e):n?n(e):Wt(e,!0)},Lr=function(e){return new Date((e>>25)+1980,(e>>21&15)-1,e>>16&31,e>>11&31,e>>5&63,(e&31)<<1)},Dr=function(e,t,n){var r=ne(e,t+28),a=ne(e,t+30),o=Ir(e.subarray(t+46,t+46+r),ne(e,t+8)&2048,n),i=t+46+r,l=Pr(e,i,a,Q(e,t+20),Q(e,t+24),Q(e,t+42)),f=l[0],h=l[1],c=l[2];return[ne(e,t+10),Lr(Q(e,t+12)),f,h,o,i+a+ne(e,t+32),Q(e,t+38),c]},Pr=function(e,t,n,r,a,o){var i=r==4294967295,l=a==4294967295,f=o==4294967295,h=t+n,c=i+l+f;if(c){for(;t+4<h;t+=4+ne(e,t+2))if(ne(e,t)==1)return[i?Fe(e,t+4+8*l):r,l?Fe(e,t+4):a,f?Fe(e,t+4+8*(l+i)):o,1]}return[r,a,o,0]},vn=function(e){var t=0;if(e)for(var n in e){var r=e[n].length;t+=r+4}return t>65535&&F(9),t},St=function(e,t,n){return Math.max(e,t,n)>4294967295?n<0?20:28:0},_t=function(e,t,n,r,a,o,i,l){var f=r.length,h=l&&l.length,c=n.extra,d=n.size;c&&c[1]&&F(9),R(e,t,i>=0?33639248:67324752),t+=4,i>=0&&(e[t++]=20,e[t++]=n.os),e[t]=20,t+=2,e[t++]=n.flag<<1|(o<0&&8),e[t++]=a&&8,e[t++]=n.compression,e[t++]=n.compression>>8;var u=new Date(n.mtime==null?Date.now():n.mtime),p=u.getFullYear()-1980;if((p<0||p>119)&&F(10),R(e,t,p<<25|u.getMonth()+1<<21|u.getDate()<<16|u.getHours()<<11|u.getMinutes()<<5|u.getSeconds()>>1),t+=4,o>=0){var g=St(d,o,i);if(g){var x=new D(g-4);c=Dt(c||{},{1:x}),ge(x,0,d),ge(x,8,o),i>=0&&(ge(x,16,i),i=4294967295),d=o=4294967295}R(e,t,n.crc),R(e,t+4,o),R(e,t+8,d)}R(e,t+12,f),R(e,t+14,vn(c)),t+=16,i>=0&&(R(e,t,h),R(e,t+6,n.attrs),R(e,t+10,i),t+=14),e.set(r,t),t+=f;for(var m in c){var $=c[m],E=$.length;R(e,t,+m),R(e,t+2,E),e.set($,t+4),t+=4+E}return h&&(e.set(l,t),t+=h),t},Nr=function(e,t){return e>65535||t>4294967295?98:22},Rr=function(e,t,n,r,a,o){(r>65535||o>4294967295)&&(R(e,t,101075792),e[t+4]=44,e[t+12]=e[t+14]=45,ge(e,t+24,r),ge(e,t+32,r),ge(e,t+40,a),ge(e,t+48,o),R(e,t+56,117853008),ge(e,t+64,t+n),e[t+72]=1,r=65535,a=o=4294967295,t+=76),R(e,t,101010256),R(e,t+8,r),R(e,t+10,r),R(e,t+12,a),R(e,t+16,o)};function Hr(e,t){t||(t={});var n=Object.create(null),r=[];mn(e,"",n,t);var a=0,o=0;for(var i in n){var l=n[i],f=l[0],h=l[1],c=h.level==0?0:8,d=zt(i),u=d.length,p=h.comment,g=p&&zt(p),x=g?g.length:0,m=vn(h.extra);u>65535&&F(11),x>65535&&F(15);var $=c?Mr(f,h):f,E=$.length,S=Ar();S.p(f),r.push(Dt(h,{size:f.length,crc:S.d(),c:$,f:d,m:g,u:u!=i.length||g&&p.length!=x,o:a,compression:c}));var v=30+u+m+St(f.length,E,-1)+E;o+=v+46+u+m+St(f.length,E,a)+x,a+=v}for(var k=new D(o+Nr(r.length,a)),U=a,C=o-a,y=0;y<r.length;++y){var d=r[y];k.set(d.c,_t(k,d.o,d,d.f,d.u,d.c.length,-1)),a=_t(k,a,d,d.f,d.u,d.c.length,d.o,d.m)}return Rr(k,a,0,r.length,C,U),k}function Fr(e,t){for(var n=Object.create(null),r=e.length,a=r-22;Q(e,a)!=101010256;--a)(a<0||r-a>65558)&&F(13);var o=ne(e,a+8),i=Q(e,a+16);if(Q(e,a-20)==117853008){var l=Fe(e,a-12);Q(e,l)==101075792&&(o=Q(e,l+32),i=Fe(e,l+48))}if(!o)return n;for(var f=t,h=0;h<o;++h){var c=Dr(e,i,f),d=c[0];c[1];var u=c[2],p=c[3],g=c[4],x=c[5];c[6];var m=c[7],$=Tr(e,m);i=x,(i>r||$+u>r||d==8&&p>u*1032)&&F(13),d?d==8?n[g]=Ur(e.subarray($,$+u),{out:new D(p)}):F(14,"unknown compression type "+d):n[g]=_e(e,$,$+u)}return n}const Ve="tq-cover",Ye="tq-coverpage";function xn(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function Vr(e){return!e||e.length<8?null:e[0]===255&&e[1]===216&&e[2]===255?{mime:"image/jpeg",ext:"jpeg"}:e[0]===137&&e[1]===80&&e[2]===78&&e[3]===71&&e[4]===13&&e[5]===10&&e[6]===26&&e[7]===10?{mime:"image/png",ext:"png"}:null}function qr(e){if(!e||e.length<4)return null;if(e.length>=24&&e[0]===137&&e[1]===80&&e[2]===78&&e[3]===71&&e[12]===73&&e[13]===72&&e[14]===68&&e[15]===82){const t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint32(16,!1),r=t.getUint32(20,!1);return n>0&&r>0?{width:n,height:r}:null}if(e[0]===255&&e[1]===216){let t=2;const n=e.length;for(;t+1<n;){for(;t<n&&e[t]!==255;)t++;for(;t<n&&e[t]===255;)t++;if(t>=n)break;const r=e[t++];if(r===217||r===218)break;if(r===1||r>=208&&r<=216)continue;if(t+1>=n)break;const a=e[t]<<8|e[t+1];if(a<2||t+a>n)break;if(r>=192&&r<=207&&r!==196&&r!==200&&r!==204&&a>=7){const i=e[t+3]<<8|e[t+4],l=e[t+5]<<8|e[t+6];if(l>0&&i>0)return{width:l,height:i}}t+=a}}return null}function bn(e){return typeof e!="string"?!1:/properties\s*=\s*["'][^"']*cover-image/i.test(e)||/<meta[^>]*name\s*=\s*["']cover["']/i.test(e)}function zr(e,t,n){const r=xn(e||"جلد"),a=`${Ve}.${t||"jpeg"}`;return n&&n.width>0&&n.height>0?`<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" dir="rtl" lang="fa">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
<title>${r}</title>
<style type="text/css">
@page { margin: 0; padding: 0; }
html, body { margin: 0; padding: 0; width: 100%; height: 100%; text-align: center; }
div { margin: 0; padding: 0; width: 100%; height: 100%; text-align: center; }
svg { display: block; width: 100%; height: 100%; }
</style>
</head>
<body>
<div>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="100%" height="100%" viewBox="0 0 ${n.width} ${n.height}" preserveAspectRatio="xMidYMid meet">
<image width="${n.width}" height="${n.height}" xlink:href="${a}"/>
</svg>
</div>
</body>
</html>
`:`<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" dir="rtl" lang="fa">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
<title>${r}</title>
<style type="text/css">
@page { margin: 0; padding: 0; }
html, body { margin: 0; padding: 0; width: 100%; height: 100%; text-align: center; }
img { width: 100%; height: 100%; max-width: 100%; max-height: 100%; object-fit: contain; }
</style>
</head>
<body><img src="${a}" alt="${r}"/></body>
</html>
`}function Wr(e,t,n,r){if(typeof e!="string"||!e||bn(e))return null;const a=`${Ve}.${r||"jpeg"}`,o=`${Ye}.xhtml`,i=xn(n||"جلد"),l=e.search(/<\/manifest>/i);if(l<0)return null;const f=`
    <item id="${Ve}" href="${a}" media-type="${t}" properties="cover-image"/>
    <item id="${Ye}" href="${o}" media-type="application/xhtml+xml"/>`;e=e.slice(0,l)+f+e.slice(l);const h=e.search(/<\/metadata>/i);h>=0&&(e=e.slice(0,h)+`
    <meta name="cover" content="${Ve}"/>`+e.slice(h));const c=e.match(/<spine[^>]*>/i);if(c){const p=c.index+c[0].length;e=e.slice(0,p)+`
    <itemref idref="${Ye}"/>`+e.slice(p)}const d=`
    <reference type="cover" title="${i}" href="${o}"/>
  `,u=e.match(/<guide\s*\/>/i);if(u)e=e.slice(0,u.index)+`<guide>${d}</guide>`+e.slice(u.index+u[0].length);else{const p=e.search(/<\/guide>/i);if(p>=0)e=e.slice(0,p)+d+e.slice(p);else{const g=e.search(/<\/package>/i);g>=0&&(e=e.slice(0,g)+`<guide>${d}</guide>
`+e.slice(g))}}return e}function _r(e,t,n){try{const r=Vr(t);if(!r)return{bytes:e,added:!1,note:"invalid image"};const a=Fr(e),o=a["META-INF/container.xml"];if(!o)return{bytes:e,added:!1,note:"no container.xml"};const i=new TextDecoder("utf-8"),l=new TextEncoder,h=i.decode(o).match(/full-path\s*=\s*"([^"]+)"/i),c=h&&h[1];if(!c||!a[c])return{bytes:e,added:!1,note:"no OPF"};const d=i.decode(a[c]);if(bn(d))return{bytes:e,added:!1,note:"already has cover"};const u=Wr(d,r.mime,n,r.ext);if(!u)return{bytes:e,added:!1,note:"OPF patch failed"};const p=c.lastIndexOf("/"),g=p>=0?c.slice(0,p+1):"",x=qr(t),m={};a.mimetype&&(m.mimetype=[a.mimetype,{level:0}]);for(const[E,S]of Object.entries(a))E!=="mimetype"&&(E===c?m[E]=[l.encode(u),{level:6}]:m[E]=[S,{level:6}]);return m[`${g}${Ve}.${r.ext}`]=[t,{level:0}],m[`${g}${Ye}.xhtml`]=[l.encode(zr(n,r.ext,x)),{level:6}],{bytes:Hr(m),added:!0,note:"added"}}catch(r){return{bytes:e,added:!1,note:String(r?.message||r)}}}class yn extends Error{constructor(t,n){super(`«${n}» در کتابخانه‌ی شما نیست و باید ابتدا خریداری شود.`),this.name="NotOwnedError",this.paymentUrl=t}}function jr(e,t,n){const r=n==="pdf"?"application/pdf":"application/epub+zip",a=new Blob([e],{type:r}),o=URL.createObjectURL(a),i=document.createElement("a");i.href=o,i.download=t,document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(o),1e4)}async function Gr(e,t,{onStage:n,onProgress:r,signal:a}={}){const o=an();if(!o||!o.session)throw new ce("برای دانلود کتاب ابتدا وارد حساب طاقچه شوید.",{authExpired:!0});const i=t.orderType===He.PREVIEW;n?.("در حال ثبت درخواست دریافت از طاقچه…");const l=await er(o.session,e.id,t.orderType,a);if(!l.downloadUrl)throw l.paymentUrl?new yn(l.paymentUrl,e.title):l.serverMessage?new Error(`پیام سرور طاقچه: ${l.serverMessage}`):new Error("لینک دانلودی از سرور دریافت نشد (ممکن است این کتاب صوتی باشد یا در اشتراک شما در دسترس نباشد).");let f=[];if(l.indexData){const v=On(l.indexData);if(!v)throw new Error("دیکود indexData ناموفق بود.");const k=Tn(v);if(!k)throw new Error("استخراج کلید رمزگشایی ناموفق بود.");f=[k]}else if(l.key&&!l.key.startsWith("!!"))f=In(l.key);else if(!i)throw new Error("کلید رمزگشایی (indexData) دریافت نشد. یک‌بار خارج شوید و دوباره وارد شوید.");const h=e.raw?.files||e.files||[],c=i?lr({files:h}):sn({...e.raw,files:h}).type,d=h.find(v=>v.type===l.type)?.size||h.find(v=>v.type===c)?.size||0;n?.("در حال دانلود فایل کتاب…");const u=await tr(l.downloadUrl,{signal:a,onProgress:(v,k)=>{r?.(v,k||d)}});n?.("در حال رمزگشایی فایل در مرورگر…");let p=null;if(Qe(u))p=u;else{if(f.length===0)throw new Error("فایل رمزنگاری شده است و کلید رمزگشایی پیدا نشد.");for(const v of f){const k=Pn(u,v);if(k){p=k;break}}if(!p)throw new Error("رمزگشایی فایل ناموفق بود (فرمت یا کلید سازگار نبود).")}const x=Qe(p)||(l.type===1?"pdf":"epub");let m=p,$=!1;const E=be();if(x==="epub"&&!i&&E.embedCover&&e.cover){n?.("در حال افزودن تصویر جلد به EPUB…");const v=await nr(e.cover,a);if(v){const k=_r(p,v,e.title);m=k.bytes,$=k.added}}const S=hr(e.title,e.author,x,i);return jr(m,S,x),{filename:S,ext:x,bytes:m.length,coverAdded:$}}const M=(e,t=18,n="")=>`<svg class="icon ${n}" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`,A={bookLogo:(e=24)=>M('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h6"/>',e),search:(e=18)=>M('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',e),close:(e=18)=>M('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',e),user:(e=18)=>M('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',e),logout:(e=18)=>M('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',e),settings:(e=18)=>M('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',e),sun:(e=18)=>M('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',e),moon:(e=18)=>M('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',e),download:(e=18)=>M('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',e),star:(e=14)=>`<svg class="icon icon-star" width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,copy:(e=15)=>M('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',e),check:(e=16)=>M('<polyline points="20 6 9 17 4 12"/>',e),grid:(e=18)=>M('<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>',e),library:(e=18)=>M('<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',e),sparkles:(e=16)=>M('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',e),chevronLeft:(e=16)=>M('<path d="m15 18-6-6 6-6"/>',e),chevronDown:(e=16)=>M('<path d="m6 9 6 6 6-6"/>',e),external:(e=16)=>M('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',e),refresh:(e=16)=>M('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/>',e),swap:(e=16)=>M('<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',e),eye:(e=16)=>M('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',e),eyeOff:(e=16)=>M('<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',e),shield:(e=16)=>M('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',e),cloud:(e=18)=>M('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',e),github:(e=17)=>M('<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',e),bookOpen:(e=18)=>M('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',e),infinity:(e=16)=>M('<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/>',e)},Xr=`/**
 * Stateless CORS proxy for Taaghche Downloader Web (Cloudflare Worker).
 *
 * Security:
 *   - Strictly allowlists Taaghche domains only (never an open proxy).
 *   - Stateless: never logs or stores credentials, sessions, or book data.
 *   - Sets Android app User-Agent so /v4/auth/login-with-password mints an
 *     Android session capable of receiving decryption indexData.
 *
 * Usage:
 *   https://<your-worker>.workers.dev/?url=https%3A%2F%2Fget.taaghche.com%2Fv2%2Fcategories
 */

const ALLOWED_ORIGINS = new Set([
  'https://hamedafra.github.io',
]);

const ALLOWED_HOST_SUFFIXES = [
  '.taaghche.com',
  '.taaghchecdn.com',
  '.taaghche.ir',
];
const ALLOWED_EXACT_HOSTS = new Set(['taaghche.com']);

const FORWARD_REQ_HEADERS = [
  'content-type',
  'accept',
  'range',
  'session',
  'x-app-name',
  'x-app-version',
  'x-app-version-name',
  'x-platform',
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return /^http:\\/\\/(localhost|127\\.0\\.0\\.1)(:\\d+)?$/.test(origin);
}

function isAllowedHost(hostname) {
  const h = hostname.toLowerCase();
  if (ALLOWED_EXACT_HOSTS.has(h)) return true;
  return ALLOWED_HOST_SUFFIXES.some((s) => h.endsWith(s));
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Session, X-App-Name, X-App-Version, X-App-Version-Name, X-Platform, Range',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = isAllowedOrigin(origin);

    if (request.method === 'OPTIONS') {
      if (!allowedOrigin) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const reqUrl = new URL(request.url);
    const targetRaw = reqUrl.searchParams.get('url');

    if (!targetRaw) {
      return new Response(
        JSON.stringify({ ok: true, service: 'taaghche-downloader-proxy' }),
        {
          status: 200,
          headers: {
            ...(allowedOrigin ? corsHeaders(origin) : {}),
            'Content-Type': 'application/json',
          },
        },
      );
    }

    if (!allowedOrigin) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cors = corsHeaders(origin);

    let target;
    try {
      target = new URL(targetRaw);
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid target URL' }), {
        status: 400,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    if (target.protocol !== 'https:' || !isAllowedHost(target.hostname)) {
      return new Response(JSON.stringify({ error: 'Host not allowed' }), {
        status: 403,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    const upstreamHeaders = new Headers();
    upstreamHeaders.set('User-Agent', 'okhttp/4.11.0');
    for (const key of FORWARD_REQ_HEADERS) {
      const val = request.headers.get(key);
      if (val !== null) upstreamHeaders.set(key, val);
    }

    const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
    const bodyBuf = hasBody ? await request.arrayBuffer() : undefined;
    if (bodyBuf) {
      upstreamHeaders.set('Content-Length', String(bodyBuf.byteLength));
    }
    const upstream = await fetch(target.toString(), {
      method: request.method,
      headers: upstreamHeaders,
      body: bodyBuf,
      redirect: 'follow',
    });

    const respHeaders = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(cors)) {
      respHeaders.set(k, v);
    }
    respHeaders.delete('set-cookie');

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: respHeaders,
    });
  },
};
`,wn=Xr;function b(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function G(e,t="info",n=4200){let r=document.querySelector(".toast-container");r||(r=document.createElement("div"),r.className="toast-container",document.body.appendChild(r));const a=document.createElement("div");a.className=`toast ${t}`,a.textContent=e,r.appendChild(a),setTimeout(()=>{a.style.opacity="0",a.style.transition="opacity 0.2s",setTimeout(()=>a.remove(),220)},n)}async function jt(e,t="کپی شد"){try{await navigator.clipboard.writeText(e),G(t,"success",2500)}catch{const n=document.createElement("textarea");n.value=e,n.style.position="fixed",n.style.opacity="0",document.body.appendChild(n),n.select(),document.execCommand("copy"),n.remove(),G(t,"success",2500)}}const s={view:"preset",presetKey:"new",activeCategory:null,searchTerm:"",searchSort:be().searchSort??0,browseOrder:be().browseOrder??null,libraryTab:"text",libraryStart:0,loading:!1,loadingMore:!1,error:null,isCorsError:!1,items:[],boxes:[],hasMore:!1,nextOffset:null,categories:[],categoriesLoaded:!1,categoryFilter:"",session:an(),settings:be(),abortController:null,modal:null};function $n(){const e=s.settings.theme||"auto",t=e==="dark"||e==="auto"&&window.matchMedia?.("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=t?"dark":"light"}function Jr(){const e=document.documentElement.dataset.theme==="dark";s.settings=ze({theme:e?"light":"dark"}),$n(),O()}function it(){s.abortController&&(s.abortController.abort(),s.abortController=null)}async function nt(e,{append:t=!1}={}){t?(s.loadingMore=!0,O()):(it(),s.loading=!0,s.error=null,s.isCorsError=!1,s.items=[],s.boxes=[],s.hasMore=!1,s.nextOffset=null,O());const n=new AbortController;s.abortController=n;try{const r=t&&s.nextOffset||"0-0-16-16",a=await Xn(e,r,s.browseOrder,n.signal),o=dr(a);t?(s.items=[...s.items,...o.items],s.boxes=[...s.boxes,...o.boxes]):(s.items=o.items,s.boxes=o.boxes),s.hasMore=o.hasMore,s.nextOffset=o.nextOffset}catch(r){if(r?.name==="AbortError")return;s.error=r.message||"خطا در دریافت اطلاعات.",s.isCorsError=!!r.isCors}finally{s.loading=!1,s.loadingMore=!1,O()}}async function kn({append:e=!1}={}){const t=s.searchTerm.trim();if(!t)return;e?(s.loadingMore=!0,O()):(it(),s.loading=!0,s.error=null,s.isCorsError=!1,s.items=[],s.boxes=[],s.hasMore=!1,s.nextOffset=null,O());const n=new AbortController;s.abortController=n;try{const r=await Gn(t,s.searchSort,e?s.nextOffset:null,n.signal),a=cr(r);s.items=e?[...s.items,...a.items]:a.items,s.hasMore=a.hasMore,s.nextOffset=a.nextOffset}catch(r){if(r?.name==="AbortError")return;s.error=r.message||"خطا در جستجو.",s.isCorsError=!!r.isCors}finally{s.loading=!1,s.loadingMore=!1,O()}}async function Pt(e=!1){if(it(),s.error=null,s.isCorsError=!1,!e){const n=Rt(!1);if(n&&n.length>0){s.categories=dt(n),s.categoriesLoaded=!0,s.loading=!1,O();return}}s.loading=!0,O();const t=new AbortController;s.abortController=t;try{const r=(await Jn(t.signal))?.categories||[];Hn(r),s.categories=dt(r),s.categoriesLoaded=!0,e&&G(`دسته‌بندی‌ها بروزرسانی شد (${z(s.categories.length)} دسته)`,"success")}catch(n){if(n?.name==="AbortError")return;const r=Rt(!0);r&&r.length>0?(s.categories=dt(r),s.categoriesLoaded=!0,G("نمایش دسته‌بندی‌های ذخیره‌شده (آفلاین)","info")):(s.error=n.message||"دریافت دسته‌بندی‌ها ناموفق بود.",s.isCorsError=!!n.isCors)}finally{s.loading=!1,O()}}async function Ee({append:e=!1}={}){if(!s.session){s.items=[],s.hasMore=!1,s.loading=!1,s.error=null,O();return}e?(s.loadingMore=!0,O()):(it(),s.loading=!0,s.error=null,s.isCorsError=!1,s.items=[],s.libraryStart=0,s.hasMore=!1,O());const t=et.find(r=>r.key===s.libraryTab)||et[0],n=new AbortController;s.abortController=n;try{const a=(await Zn(s.session.session,s.libraryStart,xt,t,n.signal))?.books||[],o=a.map(l=>l.book||l.id).filter(Boolean);let i=[];if(o.length>0){const l=new Map(a.map(c=>[Number(c.book||c.id),c.status])),f=await Qn(o,n.signal),h=new Map((Array.isArray(f)?f:[]).map(c=>[Number(c.id),c]));for(const c of o){const d=h.get(Number(c))||{id:c},u=tt({...d,status:l.get(Number(c))});u&&i.push(u)}}s.items=e?[...s.items,...i]:i,s.libraryStart+=a.length,s.hasMore=a.length>=xt}catch(r){if(r?.name==="AbortError")return;r.authExpired?(at(),s.session=null,G("نشست کاربری منقضی شد. لطفاً دوباره وارد شوید.","error"),Se(()=>Ee())):(s.error=r.message||"خطا در دریافت کتاب‌های من.",s.isCorsError=!!r.isCors)}finally{s.loading=!1,s.loadingMore=!1,O()}}function Ze(e){const t=ke.find(n=>n.key===e)||ke[0];s.view="preset",s.presetKey=t.key,s.activeCategory=null,nt(t.filters)}function Gt(){s.view="categories",s.activeCategory=null,Pt(!1)}function Kr(e){s.view="category",s.activeCategory=e;const t={list:[{type:$e.category,value:e.id},{type:$e.bookType,value:0},{type:$e.target,value:0}]};nt(t)}function En(e){const t=String(e||"").trim();t&&(s.view="search",s.searchTerm=t,s.activeCategory=null,kn())}function Xt(e=s.libraryTab){if(s.view="library",s.libraryTab=e,s.activeCategory=null,!s.session){O(),Se(()=>Ee());return}Ee()}function Ne({append:e=!1}={}){if(s.view==="preset"){const t=ke.find(n=>n.key===s.presetKey)||ke[0];nt(t.filters,{append:e})}else s.view==="category"&&s.activeCategory?nt({list:[{type:$e.category,value:s.activeCategory.id},{type:$e.bookType,value:0},{type:$e.target,value:0}]},{append:e}):s.view==="search"?kn({append:e}):s.view==="library"?Ee({append:e}):s.view==="categories"&&Pt(!0)}async function Nt(e){const t=new AbortController;s.modal={kind:"book",item:e,details:e.raw?.description?e.raw:null,loading:!0,error:null,fetchAbort:t,dlAbort:null,dlState:null,paymentUrl:null},N();try{const n=await Kn(e.id,t.signal),r=n?.book||n;s.modal?.kind==="book"&&s.modal.item.id===e.id&&(s.modal.details=r,s.modal.loading=!1,N())}catch(n){if(n?.name==="AbortError")return;s.modal?.kind==="book"&&s.modal.item.id===e.id&&(s.modal.loading=!1,s.modal.error=n.message,N())}}function Se(e=null){s.modal={kind:"login",onAfter:e,busy:!1,error:null,showPass:!1},N(),setTimeout(()=>document.getElementById("login-contact")?.focus(),50)}function gt(){s.modal={kind:"settings",proxyDraft:s.settings.proxyUrl||"",testStatus:null},N()}function Yr(e,t){s.modal={kind:"lightbox",url:e,title:t,prev:s.modal},N()}function xe(){if(s.modal){if(s.modal.kind==="lightbox"&&s.modal.prev){s.modal=s.modal.prev,N();return}s.modal.fetchAbort?.abort(),s.modal.dlAbort?.abort(),s.modal=null,N()}}async function Zr(e){if(s.modal?.kind!=="book")return;if(!s.session){const o=s.modal.item;Se(()=>{Nt(o)});return}const t=s.modal,n=t.details||t.item.raw||{},r={id:n.id||t.item.id,title:n.title||t.item.title,author:on(n.authors,4)||t.item.author,cover:n.coverUri||t.item.cover,raw:n};t.dlAbort?.abort();const a=new AbortController;t.dlAbort=a,t.paymentUrl=null,t.dlState={stage:"در حال آماده‌سازی…",received:0,total:0},N();try{const o=await Gr(r,e,{signal:a.signal,onStage:l=>{s.modal===t&&(t.dlState={...t.dlState||{},stage:l},Jt())},onProgress:(l,f)=>{s.modal===t&&(t.dlState={...t.dlState||{},received:l,total:f},Jt())}});s.modal===t&&(t.dlState=null,t.dlAbort=null,N());const i=o.ext==="epub"&&o.coverAdded?" (همراه با جلد تمام‌صفحه)":"";G(`«${o.filename}» دانلود شد${i}`,"success",5500)}catch(o){if(o?.name==="AbortError"){s.modal===t&&(t.dlState=null,t.dlAbort=null,N()),G("دانلود لغو شد.","info",2500);return}if(s.modal===t&&(t.dlState=null,t.dlAbort=null),o instanceof yn){s.modal===t&&(t.paymentUrl=o.paymentUrl,N());return}if(o?.authExpired){at(),s.session=null,O(),G("نشست کاربری منقضی شده است. دوباره وارد شوید.","error"),Se();return}s.modal===t&&N(),G(o?.message||"دانلود ناموفق بود.","error",6e3)}}function Jt(){const e=s.modal;if(!e||e.kind!=="book"||!e.dlState)return;const t=document.getElementById("dl-stage"),n=document.getElementById("dl-pct"),r=document.getElementById("dl-fill");if(!t||!r){N();return}const{stage:a,received:o=0,total:i=0}=e.dlState;if(t.textContent=a,i>0){const l=Math.min(100,Math.round(o/i*100));n.textContent=`${z(l)}٪ (${Ke(o)} / ${Ke(i)})`,r.style.width=`${l}%`}else o>0?(n.textContent=Ke(o),r.style.width="65%"):(n.textContent="",r.style.width="20%")}function Kt(e){const t=ln(e.raw||e),n=bt(e.price),r=e.price!==null&&e.price<=0,a=e.rating&&e.rating>0?`<span class="book-rating">${A.star(13)} ${z(e.rating.toFixed(1))}</span>`:"";return`
    <article class="book-card" data-book-id="${e.id}" tabindex="0" role="button" aria-label="${b(e.title)}">
      <div class="book-cover-wrap">
        <img class="book-cover" src="${b(e.cover)}" alt="${b(e.title)}" loading="lazy" decoding="async" />
        <div class="book-badges">
          ${e.subscription?`<span class="badge-pill badge-infinity">${A.infinity(12)} بی‌نهایت</span>`:"<span></span>"}
          <span class="badge-pill badge-format">${b(t)}</span>
        </div>
      </div>
      <div class="book-body">
        <h3 class="book-title">${b(e.title)}</h3>
        ${e.author?`<p class="book-author">${b(e.author)}</p>`:""}
        <div class="book-footer">
          <span class="book-price ${r?"free":""}">${b(n||"—")}</span>
          ${a}
        </div>
      </div>
    </article>
  `}function Sn(e=12){let t='<div class="book-grid">';for(let n=0;n<e;n++)t+=`
      <div class="skeleton-card">
        <div class="skeleton-box skeleton-cover"></div>
        <div class="skeleton-lines">
          <div class="skeleton-box skeleton-line" style="width: 85%"></div>
          <div class="skeleton-box skeleton-line" style="width: 60%"></div>
          <div class="skeleton-box skeleton-line" style="width: 45%; margin-top: 6px"></div>
        </div>
      </div>
    `;return t+"</div>"}function Qr(){const e=document.documentElement.dataset.theme==="dark",t=Mt(),n=s.session?.user?.nickName||s.session?.user?.firstName||s.session?.user?.phoneNumber||"حساب من";return`
    <header class="header">
      <div class="header-inner">
        <button class="brand" id="btn-home" title="صفحه اصلی">
          <span class="brand-mark">${A.bookLogo(20)}</span>
          <span class="brand-text">
            <span class="brand-title">طاقچه دانلودر</span>
            <span class="brand-sub">دریافت مستقیم EPUB و PDF</span>
          </span>
        </button>

        <form class="search-form" id="search-form" role="search">
          <button type="submit" class="search-icon-btn" aria-label="جستجو">${A.search(18)}</button>
          <input
            type="text"
            id="search-input"
            class="search-input"
            placeholder="جستجوی کتاب، نویسنده یا موضوع… (کلید /)"
            value="${b(s.searchTerm)}"
            autocomplete="off"
          />
          ${s.searchTerm?`<button type="button" class="search-clear-btn" id="btn-clear-search" aria-label="پاک کردن">${A.close(14)}</button>`:""}
        </form>

        <div class="header-actions">
          <button class="icon-btn" id="btn-theme" title="${e?"حالت روشن":"حالت تیره"}" aria-label="تغییر پوسته">
            ${e?A.sun(18):A.moon(18)}
          </button>
          <button class="icon-btn" id="btn-settings" title="تنظیمات و پراکسی" aria-label="تنظیمات">
            ${A.settings(18)}
            ${t?'<span class="status-dot" title="نیاز به تنظیم پراکسی"></span>':""}
          </button>
          ${s.session?`<button class="account-btn signed-in" id="btn-account" title="خروج از حساب کاربری">
                 ${A.user(17)}
                 <span class="account-label">${b(n)}</span>
               </button>`:`<button class="account-btn" id="btn-account" title="ورود به حساب طاقچه">
                 ${A.user(17)}
                 <span class="account-label">ورود به طاقچه</span>
               </button>`}
        </div>
      </div>

      <nav class="subnav" aria-label="بخش‌ها">
        <div class="subnav-inner">
          ${ke.map(r=>`
            <button class="nav-pill ${s.view==="preset"&&s.presetKey===r.key?"active":""}" data-preset="${r.key}">
              ${b(r.title)}
            </button>
          `).join("")}
          <button class="nav-pill ${s.view==="categories"||s.view==="category"?"active":""}" id="nav-categories">
            ${A.grid(15)} دسته‌بندی‌ها
          </button>
          <span class="nav-divider"></span>
          <button class="nav-pill ${s.view==="library"?"active":""}" id="nav-library">
            ${A.library(15)} کتاب‌های من
          </button>
        </div>
      </nav>
    </header>
  `}function ea(){return Mt()?`
    <div class="setup-banner">
      <div class="setup-banner-info">
        <div class="setup-banner-icon">${A.cloud(20)}</div>
        <div>
          <h3>تنظیم پراکسی Cloudflare Worker برای اتصال از GitHub Pages</h3>
          <p>
            سرورهای طاقچه درخواست مستقیم از دامنه‌ی <code>github.io</code> را به‌خاطر CORS مسدود می‌کنند.
            کافی است در ۱ دقیقه یک Worker رایگان روی Cloudflare بسازید و آدرسش را در تنظیمات وارد کنید (تمام رمزگشایی همچنان سمت مرورگر انجام می‌شود).
          </p>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-banner-settings">
        ${A.settings(15)} تنظیم Worker و راهنما
      </button>
    </div>
  `:""}function ta(){const e=s.categoryFilter.trim(),t=e?s.categories.map(n=>{const r=n.title.includes(e),a=(n.children||[]).filter(o=>o.title.includes(e));return r?n:a.length>0?{...n,children:a}:null}).filter(Boolean):s.categories;return`
    <div class="toolbar">
      <div class="toolbar-title-group">
        <h1 class="page-title">دسته‌بندی‌های طاقچه</h1>
        <span class="page-badge">${z(s.categories.length)} دسته‌ی اصلی</span>
      </div>
      <div class="toolbar-controls">
        <button class="btn btn-secondary btn-sm" id="btn-refresh-cats">
          ${A.refresh(15)} بروزرسانی از طاقچه
        </button>
      </div>
    </div>

    <div class="cat-search-bar">
      <input
        type="text"
        id="cat-filter-input"
        class="text-input"
        placeholder="فیلتر سریع در دسته‌بندی‌ها…"
        value="${b(s.categoryFilter)}"
      />
    </div>

    ${s.loading?Sn(6):t.length===0?`
      <div class="empty-state">
        <div class="empty-icon">${A.grid(24)}</div>
        <h3>دسته‌بندی‌ای پیدا نشد</h3>
        <p>${b(s.error||"عبارت دیگری را امتحان کنید یا دوباره بروزرسانی کنید.")}</p>
        <button class="btn btn-primary" id="btn-retry-view">تلاش مجدد</button>
      </div>
    `:`
      <div class="cat-grid">
        ${t.map(n=>`
          <section class="cat-card">
            <div class="cat-card-header">
              <button class="cat-parent-btn" data-cat-id="${n.id}" data-cat-title="${b(n.title)}">
                ${b(n.title)}
                ${A.chevronLeft(15)}
              </button>
              ${n.children.length>0?`<span class="cat-count">${z(n.children.length)} زیردسته</span>`:""}
            </div>
            ${n.children.length>0?`
              <div class="cat-children">
                <button class="cat-chip" data-cat-id="${n.id}" data-cat-title="${b(n.title)}" style="font-weight:700; color: var(--accent);">
                  همه‌ی کتاب‌ها
                </button>
                ${n.children.map(r=>`
                  <button class="cat-chip" data-cat-id="${r.id}" data-cat-title="${b(r.title)}">
                    ${b(r.title)}
                  </button>
                `).join("")}
              </div>
            `:""}
          </section>
        `).join("")}
      </div>
    `}
  `}function na(){if(s.view==="categories")return ta();let e="";if(s.view==="preset"){const a=ke.find(o=>o.key===s.presetKey);e=a?a.title:"کتاب‌ها"}else s.view==="category"?e=s.activeCategory?.title||"دسته‌بندی":s.view==="search"?e=`نتایج جستجو برای «${s.searchTerm}»`:s.view==="library"&&(e="کتاب‌های من");const t=s.view==="preset"||s.view==="category",n=s.view==="search";let r="";return s.view==="library"&&!s.session?r=`
      <div class="empty-state">
        <div class="empty-icon">${A.user(24)}</div>
        <h3>وارد حساب طاقچه نشده‌اید</h3>
        <p>برای مشاهده‌ی کتاب‌های خریداری‌شده، اشتراک بی‌نهایت و نشان‌شده‌ها وارد حساب طاقچه‌ی خودتان شوید.</p>
        <button class="btn btn-primary" id="btn-empty-login">ورود به حساب طاقچه</button>
      </div>
    `:s.loading?r=Sn(12):s.error?r=`
      <div class="empty-state">
        <div class="empty-icon">${A.cloud(24)}</div>
        <h3>خطا در دریافت اطلاعات</h3>
        <p>${b(s.error)}</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-retry-view">تلاش مجدد</button>
          ${s.isCorsError?'<button class="btn btn-secondary" id="btn-error-settings">تنظیم Cloudflare Worker</button>':""}
        </div>
      </div>
    `:s.boxes.length===0&&s.items.length===0?r=`
      <div class="empty-state">
        <div class="empty-icon">${A.bookOpen(24)}</div>
        <h3>کتابی پیدا نشد</h3>
        <p>در این بخش کتابی برای نمایش وجود ندارد.</p>
      </div>
    `:(s.boxes.length>0&&(r+=s.boxes.map(a=>`
        <section class="shelf-section">
          ${a.title?`<div class="shelf-header"><h2 class="shelf-title">${b(a.title)}</h2></div>`:""}
          <div class="book-grid">${a.items.map(Kt).join("")}</div>
        </section>
      `).join("")),s.items.length>0&&(r+=`<div class="book-grid">${s.items.map(Kt).join("")}</div>`),s.hasMore&&(r+=`
        <div class="load-more-wrap">
          <button class="btn btn-secondary" id="btn-load-more" ${s.loadingMore?"disabled":""}>
            ${s.loadingMore?"در حال بارگذاری…":"بارگذاری کتاب‌های بیشتر"}
          </button>
        </div>
      `)),`
    <div class="toolbar">
      <div class="toolbar-title-group">
        ${s.view==="category"?'<button class="btn btn-secondary btn-sm" id="btn-back-cats">دسته‌بندی‌ها</button>':""}
        <h1 class="page-title">${b(e)}</h1>
        ${!s.loading&&s.items.length>0?`<span class="page-badge">${z(s.items.length)} کتاب</span>`:""}
      </div>

      <div class="toolbar-controls">
        ${t?`
          <label class="select-wrap">
            <span>مرتب‌سازی:</span>
            <select class="select" id="select-browse-order">
              ${zn.map(a=>`
                <option value="${a.id===null?"":a.id}" ${s.browseOrder===a.id?"selected":""}>${b(a.label)}</option>
              `).join("")}
            </select>
          </label>
        `:""}
        ${n?`
          <label class="select-wrap">
            <span>مرتب‌سازی:</span>
            <select class="select" id="select-search-sort">
              ${Wn.map(a=>`
                <option value="${a.id}" ${s.searchSort===a.id?"selected":""}>${b(a.label)}</option>
              `).join("")}
            </select>
          </label>
        `:""}
      </div>
    </div>

    ${s.view==="library"&&s.session?`
      <div class="tabs-bar" role="tablist">
        ${et.map(a=>`
          <button class="tab-btn ${s.libraryTab===a.key?"active":""}" data-lib-tab="${a.key}" role="tab">
            ${b(a.title)}
          </button>
        `).join("")}
      </div>
    `:""}

    ${r}
  `}function ra(e){const t=e.details||e.item.raw||{},n=t.title||e.item.title||"",r=t.subtitle||e.item.subtitle||"",a=t.coverUri||e.item.cover||Bt(e.item.id),o=Array.isArray(t.authors)&&t.authors.length>0?t.authors:e.item.authors||[],i=t.publisher||e.item.publisher||"",l=t.persianShortDate||t.publishDate||"",f=Number(t.numberOfPages||e.item.pages||0),h=Number(t.rating||e.item.rating||0),c=Number(t.rateCounts||e.item.rateCounts||0),d=t.ISBN||"",u=ln(t),p=sn(t),g=p.size?Ke(p.size):"",x=le(t)?or(t.sumDurationSeconds):"",m=t.price!==void 0?Number(t.price):e.item.price,$=t.beforeOffPrice!==void 0?Number(t.beforeOffPrice):e.item.beforeOff,E=t.offText||e.item.offText||"",S=e.details?cn(t):[],v=gr(t.description||""),k=t.correspondingBookId&&t.correspondingBookId!==0?t.correspondingBookId:null,U=(t.correspondingBooks||[]).find(y=>y?.title)?.title||(le(t)?"مشاهده‌ی نسخه‌ی الکترونیکی":"مشاهده‌ی نسخه‌ی صوتی"),C=[];return i&&C.push(`<span class="meta-pill">${b(i)}${l&&String(l)!=="0"?` · ${b(l)}`:""}</span>`),f>0&&C.push(`<span class="meta-pill">${z(f)} صفحه</span>`),h>0&&C.push(`<span class="meta-pill">${A.star(13)} ${z(h.toFixed(1))}${c>0?` (${z(c)})`:""}</span>`),x&&C.push(`<span class="meta-pill">${b(x)}</span>`),g&&C.push(`<span class="meta-pill">${b(g)}</span>`),u&&C.push(`<span class="meta-pill" dir="ltr">${b(u)}</span>`),d&&C.push(`<button class="meta-pill clickable" id="btn-copy-isbn" data-isbn="${b(d)}" title="کپی شابک" dir="ltr">${A.copy(13)} ISBN ${b(d)}</button>`),`
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-label="${b(n)}">
        <div class="modal-header">
          <h2>مشخصات کتاب</h2>
          <button class="icon-btn" id="btn-close-modal" aria-label="بستن">${A.close(18)}</button>
        </div>

        <div class="modal-body">
          <div class="detail-hero">
            <button class="detail-cover-btn ${le(t)?"audio-cover":""}" id="btn-zoom-cover" title="مشاهده‌ی جلد تمام‌صفحه">
              <img src="${b(a)}" alt="${b(n)}" />
            </button>

            <div class="detail-info">
              <h1>${b(n)}</h1>
              ${r?`<p class="detail-subtitle">${b(r)}</p>`:""}

              ${o.length>0?`
                <div class="author-chips">
                  ${o.slice(0,6).map(y=>{const P=`${y.firstName||""} ${y.lastName||""}`.replace(/\s+/g," ").trim(),w={2:"مترجم",3:"ویراستار",4:"گوینده"}[y.type];return P?`<button class="author-chip" data-author-search="${b(P)}" title="جستجوی آثار این نویسنده">
                      ${A.search(12)} ${b(w?`${P} (${w})`:P)}
                    </button>`:""}).join("")}
                </div>
              `:""}

              <div class="meta-pills">${C.join("")}</div>

              ${m!=null?`
                <div class="price-block">
                  <span class="price-current ${m<=0?"free":""}">${b(bt(m))}</span>
                  ${$&&$>m?`<span class="price-before">${b(bt($))}</span>`:""}
                  ${E?`<span class="price-off">${b(E)}</span>`:""}
                </div>
              `:""}

              ${e.loading?`
                <div style="font-size:13px; color:var(--text-muted); margin-top:8px;">در حال دریافت اطلاعات کامل و گزینه‌های دانلود…</div>
              `:le(t)?`
                <div class="notice-box" style="margin-top:8px; margin-bottom:10px;">
                  <span>این عنوان <b>کتاب صوتی</b> است. دانلود مستقیم در حال حاضر فقط برای کتاب‌های متنی (<b>EPUB</b> و <b>PDF</b>) پشتیبانی می‌شود.</span>
                </div>
                ${k?`
                  <div class="offer-actions">
                    <button class="btn btn-primary" id="btn-other-edition" data-other-id="${k}" data-other-audio="false">
                      ${A.swap(15)} مشاهده و دانلود نسخه‌ی الکترونیکی
                    </button>
                  </div>
                `:""}
              `:`
                <div class="offer-actions">
                  ${S.map((y,P)=>`<button class="btn ${y.kind==="borrow"?"btn-infinity":y.primary?"btn-primary":"btn-secondary"}" data-offer-idx="${P}" ${e.dlState?"disabled":""}>
                      ${A.download(16)} ${b(y.label)}
                    </button>`).join("")}
                  ${k?`
                    <button class="btn btn-secondary" id="btn-other-edition" data-other-id="${k}" data-other-audio="${!le(t)}">
                      ${A.swap(15)} ${b(U)}
                    </button>
                  `:""}
                </div>
              `}

              ${e.dlState?`
                <div class="progress-card">
                  <div class="progress-top">
                    <span id="dl-stage">${b(e.dlState.stage)}</span>
                    <span id="dl-pct" style="font-size:12px; color:var(--text-secondary);"></span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" id="dl-fill" style="width: 20%"></div>
                  </div>
                  <div style="margin-top:10px; text-align:left;">
                    <button class="btn btn-danger btn-sm" id="btn-cancel-dl">لغو دانلود</button>
                  </div>
                </div>
              `:""}

              ${e.paymentUrl?`
                <div class="payment-card">
                  <div>
                    <strong>این کتاب هنوز خریداری نشده است.</strong>
                    <div style="color:var(--text-secondary); margin-top:2px;">ابتدا کتاب را در سایت طاقچه خریداری کنید و سپس اینجا دانلود نمایید.</div>
                  </div>
                  <a class="btn btn-primary btn-sm" href="${b(e.paymentUrl)}" target="_blank" rel="noopener noreferrer">
                    ${A.external(14)} خرید در طاقچه
                  </a>
                </div>
              `:""}
            </div>
          </div>

          ${v.length>0?`
            <div class="detail-description">
              <h3>معرفی کتاب</h3>
              ${v.map(y=>`<p>${b(y)}</p>`).join("")}
            </div>
          `:""}
        </div>
      </div>
    </div>
  `}function aa(e){return`
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal modal-sm" role="dialog" aria-modal="true" aria-label="ورود به حساب طاقچه">
        <div class="modal-header">
          <h2>ورود به حساب طاقچه</h2>
          <button class="icon-btn" id="btn-close-modal" aria-label="بستن">${A.close(18)}</button>
        </div>

        <div class="modal-body">
          <div class="notice-box">
            ${A.shield(18)}
            <span>اطلاعات ورود شما فقط در <code>localStorage</code> مرورگر خودتان ذخیره می‌شود و مستقیم به سرور طاقچه (از مسیر اندروید برای دریافت کلید رمزگشایی) ارسال می‌گردد.</span>
          </div>

          ${e.error?`<div class="notice-box error">${b(e.error)}</div>`:""}

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-contact">شماره موبایل یا ایمیل</label>
              <input type="text" id="login-contact" class="text-input ltr" placeholder="09123456789 یا email@example.com" required autocomplete="username" />
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">رمز عبور</label>
              <div class="input-wrap">
                <input type="${e.showPass?"text":"password"}" id="login-password" class="text-input ltr" placeholder="••••••••" required autocomplete="current-password" style="padding-left:40px;" />
                <button type="button" class="input-eye-btn" id="btn-toggle-pass" aria-label="نمایش رمز">
                  ${e.showPass?A.eyeOff(16):A.eye(16)}
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width:100%;" ${e.busy?"disabled":""}>
              ${e.busy?"در حال ورود…":"ورود به حساب کاربری"}
            </button>
          </form>
        </div>
      </div>
    </div>
  `}function oa(e){const t=Ct();return`
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal modal-md" role="dialog" aria-modal="true" aria-label="تنظیمات">
        <div class="modal-header">
          <h2>تنظیمات و اتصال</h2>
          <button class="icon-btn" id="btn-close-modal" aria-label="بستن">${A.close(18)}</button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label class="form-label" for="settings-proxy">آدرس پراکسی Cloudflare Worker</label>
            <div style="display:flex; gap:8px;">
              <input
                type="url"
                id="settings-proxy"
                class="text-input ltr"
                placeholder="https://taaghche-proxy.yourname.workers.dev"
                value="${b(e.proxyDraft)}"
              />
              <button type="button" class="btn btn-secondary" id="btn-test-proxy" ${e.testStatus?.type==="busy"?"disabled":""}>
                ${e.testStatus?.type==="busy"?"تست…":"تست اتصال"}
              </button>
            </div>
            <div class="form-hint">
              ${t?"شما روی <code>localhost</code> هستید؛ بدون پراکسی هم اتصال مستقیم به API طاقچه کار می‌کند، اما برای دانلود با جلد کامل EPUB استفاده از Worker توصیه می‌شود.":"روی GitHub Pages برای عبور از محدودیت CORS طاقچه، آدرس Cloudflare Worker خودتان را وارد کنید."}
            </div>
            ${e.testStatus&&e.testStatus.type!=="busy"?`
              <div class="notice-box ${e.testStatus.type==="ok"?"success":"error"}" style="margin-top:10px; margin-bottom:0;">
                ${b(e.testStatus.text)}
              </div>
            `:""}
          </div>

          <div class="toggle-row">
            <div>
              <strong>افزودن خودکار جلد تمام‌صفحه به EPUB</strong>
              <span>جلد کتاب را به‌صورت صفحه‌ی اول تمام‌صفحه داخل فایل EPUB قرار می‌دهد.</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-embed-cover" ${s.settings.embedCover?"checked":""} />
              <span class="switch-slider"></span>
            </label>
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
            <button type="button" class="btn btn-primary" id="btn-save-settings">ذخیره تنظیمات</button>
            <button type="button" class="btn btn-secondary" id="btn-clear-cache">پاک‌سازی کش دسته‌بندی‌ها</button>
            ${s.session?`<button type="button" class="btn btn-danger" id="btn-settings-logout" style="margin-right:auto;">${A.logout(15)} خروج از حساب</button>`:""}
          </div>

          <details class="worker-guide" ${Mt()?"open":""}>
            <summary>راهنمای ۱ دقیقه‌ای ساخت Cloudflare Worker رایگان (۱۰۰ هزار درخواست روزانه)</summary>
            <ol>
              <li>وارد <a href="https://dash.cloudflare.com" target="_blank" rel="noopener noreferrer">داشبورد Cloudflare</a> شوید و از منو به <b>Workers &amp; Pages ← Create ← Create Worker</b> بروید.</li>
              <li>کد زیر را کپی کنید، جایگزین کد پیش‌فرض کنید و روی <b>Deploy</b> بزنید.</li>
              <li>آدرس ساخته‌شده (مثلاً <code>https://taaghche-proxy.xxx.workers.dev</code>) را در کادر بالا وارد و ذخیره کنید.</li>
            </ol>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-worker">
              ${A.copy(14)} کپی کد worker.js
            </button>
            <pre class="code-preview"><code>${b(wn)}</code></pre>
          </details>
        </div>
      </div>
    </div>
  `}function sa(e){return`
    <div class="modal-backdrop" id="modal-backdrop" style="cursor:zoom-out;">
      <img class="lightbox-img" src="${b(e.url)}" alt="${b(e.title)}" />
    </div>
  `}function N(){let e=document.getElementById("modal-root");if(e||(e=document.createElement("div"),e.id="modal-root",document.body.appendChild(e)),!s.modal){e.innerHTML="",document.body.style.overflow="";return}document.body.style.overflow="hidden",s.modal.kind==="book"?e.innerHTML=ra(s.modal):s.modal.kind==="login"?e.innerHTML=aa(s.modal):s.modal.kind==="settings"?e.innerHTML=oa(s.modal):s.modal.kind==="lightbox"&&(e.innerHTML=sa(s.modal)),ca()}function O(){const e=document.getElementById("app");e.innerHTML=`
    ${Qr()}
    <main class="main">
      ${ea()}
      ${na()}
    </main>
    <footer class="footer">
      ساخته‌شده بر پایه‌ی
      <a href="https://github.com/hamedafra/taaghche-downloader" target="_blank" rel="noopener noreferrer">پلاگین طاقچه برای KOReader</a>
      · تمام رمزگشایی و ساخت EPUB به‌صورت محلی در مرورگر انجام می‌شود ·
      <a href="https://github.com/hamedafra/taaghche-downloader-web" target="_blank" rel="noopener noreferrer">کد منبع در GitHub</a>
    </footer>
  `,la(),N()}function ia(e){const t=Number(e);for(const n of s.items)if(n.id===t)return n;for(const n of s.boxes)for(const r of n.items)if(r.id===t)return r;return null}function la(){document.getElementById("btn-home")?.addEventListener("click",()=>Ze("new")),document.getElementById("btn-theme")?.addEventListener("click",Jr),document.getElementById("btn-settings")?.addEventListener("click",gt),document.getElementById("btn-banner-settings")?.addEventListener("click",gt),document.getElementById("btn-error-settings")?.addEventListener("click",gt),document.getElementById("btn-account")?.addEventListener("click",()=>{s.session?confirm("از حساب طاقچه خارج شوید؟")&&(at(),s.session=null,G("از حساب کاربری خارج شدید.","info"),s.view,O()):Se(()=>{s.view==="library"&&Ee()})}),document.getElementById("search-form")?.addEventListener("submit",e=>{e.preventDefault();const t=document.getElementById("search-input")?.value||"";En(t)}),document.getElementById("btn-clear-search")?.addEventListener("click",()=>{s.searchTerm="",s.view==="search"?Ze("new"):O()}),document.querySelectorAll("[data-preset]").forEach(e=>{e.addEventListener("click",()=>Ze(e.dataset.preset))}),document.getElementById("nav-categories")?.addEventListener("click",Gt),document.getElementById("nav-library")?.addEventListener("click",()=>Xt()),document.getElementById("btn-back-cats")?.addEventListener("click",Gt),document.getElementById("btn-refresh-cats")?.addEventListener("click",()=>Pt(!0)),document.getElementById("btn-retry-view")?.addEventListener("click",()=>Ne()),document.getElementById("btn-empty-login")?.addEventListener("click",()=>Se(()=>Ee())),document.getElementById("cat-filter-input")?.addEventListener("input",e=>{s.categoryFilter=e.target.value;const t=e.target.selectionStart;O();const n=document.getElementById("cat-filter-input");n&&(n.focus(),n.setSelectionRange(t,t))}),document.querySelectorAll("[data-cat-id]").forEach(e=>{e.addEventListener("click",()=>{Kr({id:Number(e.dataset.catId),title:e.dataset.catTitle})})}),document.querySelectorAll("[data-lib-tab]").forEach(e=>{e.addEventListener("click",()=>Xt(e.dataset.libTab))}),document.getElementById("select-browse-order")?.addEventListener("change",e=>{const t=e.target.value===""?null:Number(e.target.value);s.browseOrder=t,s.settings=ze({browseOrder:t}),Ne()}),document.getElementById("select-search-sort")?.addEventListener("change",e=>{const t=Number(e.target.value);s.searchSort=t,s.settings=ze({searchSort:t}),Ne()}),document.getElementById("btn-load-more")?.addEventListener("click",()=>{Ne({append:!0})}),document.querySelectorAll(".book-card[data-book-id]").forEach(e=>{const t=()=>{const n=ia(e.dataset.bookId);n&&Nt(n)};e.addEventListener("click",t),e.addEventListener("keydown",n=>{(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),t())})})}function ca(){const e=document.getElementById("modal-backdrop");if(e){if(e.addEventListener("click",t=>{(t.target===e||s.modal?.kind==="lightbox")&&xe()}),document.getElementById("btn-close-modal")?.addEventListener("click",xe),s.modal?.kind==="book"){const t=s.modal,n=t.details||t.item.raw||{},r=t.details?cn(n):[];document.getElementById("btn-zoom-cover")?.addEventListener("click",()=>{Yr(n.coverUri||t.item.cover,n.title||t.item.title)}),document.getElementById("btn-copy-isbn")?.addEventListener("click",a=>{jt(a.currentTarget.dataset.isbn,"شابک (ISBN) کپی شد")}),document.querySelectorAll("[data-author-search]").forEach(a=>{a.addEventListener("click",()=>{const o=a.dataset.authorSearch;xe(),En(o)})}),document.querySelectorAll("[data-offer-idx]").forEach(a=>{a.addEventListener("click",()=>{const o=r[Number(a.dataset.offerIdx)];o&&Zr(o)})}),document.getElementById("btn-cancel-dl")?.addEventListener("click",()=>{t.dlAbort?.abort()}),document.getElementById("btn-other-edition")?.addEventListener("click",a=>{const o=Number(a.currentTarget.dataset.otherId),i=a.currentTarget.dataset.otherAudio==="true";Nt({id:o,title:n.title||t.item.title,cover:Bt(o,i)})})}else if(s.modal?.kind==="login"){const t=s.modal;document.getElementById("btn-toggle-pass")?.addEventListener("click",()=>{const n=document.getElementById("login-contact")?.value||"",r=document.getElementById("login-password")?.value||"";t.showPass=!t.showPass,N();const a=document.getElementById("login-contact"),o=document.getElementById("login-password");a&&(a.value=n),o&&(o.value=r)}),document.getElementById("login-form")?.addEventListener("submit",async n=>{n.preventDefault();const r=document.getElementById("login-contact")?.value.trim()||"",a=document.getElementById("login-password")?.value||"";if(!r||!a)return;t.busy=!0,t.error=null,N();const o=document.getElementById("login-contact"),i=document.getElementById("login-password");o&&(o.value=r),i&&(i.value=a);try{const l=await jn(r,a);Rn(l),s.session=l;const f=t.onAfter;xe(),O(),G("با موفقیت وارد حساب طاقچه شدید.","success"),typeof f=="function"&&f()}catch(l){t.busy=!1,t.error=l?.message||"ورود ناموفق بود.",N();const f=document.getElementById("login-contact"),h=document.getElementById("login-password");f&&(f.value=r),h&&(h.value=a)}})}else if(s.modal?.kind==="settings"){const t=s.modal;document.getElementById("settings-proxy")?.addEventListener("input",n=>{t.proxyDraft=n.target.value}),document.getElementById("btn-test-proxy")?.addEventListener("click",async()=>{const n=qe(document.getElementById("settings-proxy")?.value||"");t.proxyDraft=n,t.testStatus={type:"busy",text:"در حال تست…"},N();try{const r=await Yn(n);t.testStatus={type:"ok",text:`اتصال برقرار شد! (${z(r)} دسته‌بندی از طاقچه دریافت شد)`}}catch(r){t.testStatus={type:"err",text:r?.message||"اتصال ناموفق بود."}}N()}),document.getElementById("btn-save-settings")?.addEventListener("click",()=>{const n=qe(document.getElementById("settings-proxy")?.value||""),r=!!document.getElementById("toggle-embed-cover")?.checked;s.settings=ze({proxyUrl:n,embedCover:r}),xe(),G("تنظیمات ذخیره شد.","success"),Ne()}),document.getElementById("btn-clear-cache")?.addEventListener("click",()=>{Fn(),s.categories=[],s.categoriesLoaded=!1,G("کش دسته‌بندی‌ها پاک شد.","info")}),document.getElementById("btn-settings-logout")?.addEventListener("click",()=>{at(),s.session=null,xe(),O(),G("از حساب کاربری خارج شدید.","info")}),document.getElementById("btn-copy-worker")?.addEventListener("click",()=>{jt(wn,"کد worker.js در کلیپ‌بورد کپی شد")})}}}window.addEventListener("keydown",e=>{e.key==="Escape"&&s.modal?xe():e.key==="/"&&!s.modal&&document.activeElement?.tagName!=="INPUT"&&(e.preventDefault(),document.getElementById("search-input")?.focus())});rt();s.settings=be();$n();O();Ze("new");
