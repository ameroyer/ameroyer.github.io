// Worker: runs the Pocket TTS model that lives in the font's PTTS table.
// in:  {type:'font', name, buf}  {type:'say', id, font, voice, seed, quick, words:[{t}]}  {type:'hush', id}
// out: {type:'ready', name, voices, params}  {type:'frame', id, i, w, pcm, env, col}  {type:'cut', id, words:[[word, from, to]]} in 10 ms steps  {type:'done', id, n, quick}  {type:'error', message}
// A tiny linear reader per font: from one latent (32 numbers) to nine vowels + "not a vowel" (from build/sounds_fit.py).
// v: each voice's average latent. head: the attention head that follows the spoken word best (build/sounds_words.py).
const SOUND = {"Light":{"w":[[0.111,0.227,0.383,-0.217,-0.146,0.318,-0.553,0.329,-0.864,0.044,0.075,-0.559,0.607,-0.031,0.162,0.328,-0.007,0.58,-0.045,-0.543,-0.119,-0.03,0.33,-0.102,-0.342,-0.512,0.424,-0.356,-0.302,0.462,0.092,0.469],[-0.016,0.459,-0.006,-0.439,0.026,0.387,0.47,-0.137,-0.373,0.3,0.038,-0.064,0.18,-0.836,0.693,-0.165,0.022,-0.244,0.031,0.28,0.068,0.184,0.187,-0.142,0.356,0.154,-0.287,0.371,0.021,0.4,-0.083,-0.511],[0.03,-0.535,0.503,-0.086,0.21,0.147,0.401,-0.449,0.175,-0.195,0.287,-0.26,0.471,-0.637,-0.788,-0.61,0.447,0.34,0.271,0.215,-0.06,-0.08,-0.066,0.073,0.168,0.311,-0.316,-0.062,0.348,-0.088,0.019,0.003],[0.083,-0.136,-0.035,-0.238,-0.134,0.084,0.456,0.371,0.581,0.022,0.024,-0.22,0.078,-0.02,-0.17,0.331,-0.041,0.271,0.073,-0.376,-0.582,0.05,-0.108,0.098,-0.67,-0.393,0.952,0.173,0.253,0.345,0.185,-0.11],[0.125,-0.24,0.099,0.604,-0.11,-0.475,-0.405,-0.147,0.429,-0.624,-0.021,0.42,-0.237,0.505,-0.222,0.099,-0.071,-0.073,0.066,-0.429,-0.184,-0.256,0.079,-0.079,-0.105,0.328,0.473,0.294,-0.037,-0.454,0.119,-0.059],[-0.215,0.571,-0.177,0.319,-0.204,-0.254,-0.513,0.295,-0.349,-0.292,-0.057,0.03,-0.372,0.556,0.861,-0.195,-0.045,-0.326,-0.241,0.311,0.479,-0.084,-0.479,-0.15,0.185,0.098,-0.483,0.209,0.048,-0.526,0.277,0.083],[-0.021,0.255,-0.297,-0.361,0.058,0.084,-0.457,-0.239,-0.154,0.128,-0.062,0.24,0.041,-0.148,0.504,0.014,0.052,-0.093,0.081,0.003,0.221,0.066,0.039,0.032,0.701,0.019,0.417,0.031,-0.522,0.478,0.025,-0.13],[-0.026,-0.622,-0.249,0.007,0.412,-0.217,0.124,-0.393,0.995,0.342,-0.031,0.341,-0.12,-0.242,-0.348,-0.34,-0.153,-0.289,0.156,0.1,0.191,0.194,0.075,0.143,0.277,0.002,-0.319,-0.198,0.097,0.053,-0.673,0.112],[-0.148,-0.137,-0.394,0.235,-0.306,-0.273,0.271,0.412,-0.033,0.101,-0.15,0.008,-0.68,0.537,-0.557,0.301,-0.339,0.086,-0.234,0.298,0.053,-0.014,-0.044,0.108,-0.471,-0.084,-0.943,-0.143,0.249,-0.396,-0.0,0.058],[0.076,0.159,0.174,0.177,0.194,0.198,0.206,-0.04,-0.405,0.173,-0.104,0.063,0.032,0.317,-0.134,0.236,0.135,-0.252,-0.159,0.142,-0.067,-0.031,-0.012,0.019,-0.098,0.075,0.081,-0.32,-0.153,-0.273,0.039,0.086]],"b":[-1.022,0.703,0.591,-1.17,-0.332,-1.157,0.1,-0.768,-1.005,4.06],"v":{"anna":[0.07,-0.161,-0.058,0.022,-0.089,-0.205,0.157,-0.08,-0.525,0.366,0.082,0.161,0.258,0.116,0.274,0.584,0.063,0.167,0.21,-0.27,0.705,-0.243,0.007,0.624,0.053,-0.39,0.235,-0.511,0.032,0.244,-0.328,0.022],"george":[0.192,-0.026,0.066,-0.031,-0.08,-0.141,0.241,-0.084,-0.498,0.426,0.12,0.249,0.337,0.035,0.369,0.411,0.316,0.144,-0.153,-0.487,0.449,-0.4,0.24,0.411,0.168,-0.226,0.286,-0.631,-0.404,0.281,-0.231,-0.138]},"head":8},"Regular":{"w":[[0.04,0.254,0.49,-0.604,-0.522,0.327,-0.534,0.379,-0.617,0.255,0.041,-0.354,0.596,-0.435,0.173,0.502,-0.417,0.404,-0.065,-0.198,0.075,0.045,0.087,-0.058,-0.407,-0.308,0.299,0.127,-0.225,0.258,0.317,0.383],[0.034,0.439,0.035,-0.419,-0.038,0.225,0.814,0.026,-0.572,0.219,0.029,-0.006,0.222,-0.773,0.499,-0.082,-0.036,-0.309,0.099,0.267,0.149,0.228,0.224,-0.078,0.463,0.252,-0.371,0.429,0.013,0.197,-0.042,-0.499],[0.287,-0.284,0.372,0.063,-0.019,0.237,0.09,-0.141,0.163,-0.258,-0.06,-0.302,0.519,-0.517,-0.625,-0.715,0.401,0.214,-0.056,0.212,0.072,-0.534,0.13,0.139,0.302,0.316,-0.09,-0.157,0.289,0.069,-0.047,0.013],[-0.024,-0.284,-0.062,-0.286,-0.059,0.129,0.384,0.298,0.552,0.04,0.01,-0.109,0.214,-0.062,-0.172,0.389,0.087,0.362,-0.006,-0.306,-0.566,0.108,-0.123,0.0,-0.56,-0.309,0.88,-0.128,0.118,0.479,0.153,0.033],[-0.015,-0.249,-0.136,0.339,0.153,-0.355,-0.618,-0.254,0.511,-0.485,0.046,0.194,-0.33,0.665,-0.448,-0.123,0.046,0.114,-0.021,-0.416,-0.117,-0.127,0.041,0.006,0.042,0.189,0.683,-0.069,0.056,-0.516,0.005,-0.016],[-0.113,0.662,-0.251,0.452,-0.048,-0.148,-0.402,0.166,-0.407,-0.323,-0.009,-0.122,-0.301,0.572,0.913,-0.163,0.035,-0.435,-0.063,0.225,0.141,0.166,-0.43,-0.088,-0.032,0.071,-0.357,0.252,0.359,-0.777,0.356,0.12],[-0.075,0.119,-0.251,-0.307,0.169,-0.084,-0.43,-0.245,-0.147,0.163,0.002,0.19,-0.067,-0.222,0.318,0.112,-0.052,-0.108,0.103,0.216,0.306,0.044,-0.051,-0.018,0.612,-0.035,0.304,0.018,-0.58,0.675,0.116,-0.149],[-0.135,-0.478,-0.107,-0.097,0.118,-0.108,0.062,-0.459,0.831,0.469,-0.004,0.554,-0.179,0.034,-0.292,-0.136,0.018,-0.313,0.096,0.125,0.028,0.131,0.261,-0.046,0.101,0.033,-0.522,-0.265,-0.016,-0.074,-0.542,0.028],[-0.012,-0.419,-0.254,0.367,0.321,-0.268,0.223,0.178,0.03,-0.206,-0.021,-0.048,-0.634,0.515,-0.226,0.085,-0.226,0.208,-0.09,-0.071,-0.105,0.066,-0.16,0.196,-0.378,-0.149,-0.922,0.032,0.306,-0.512,-0.3,0.115],[0.011,0.242,0.163,0.493,-0.076,0.044,0.412,0.053,-0.345,0.125,-0.034,0.005,-0.04,0.224,-0.139,0.132,0.143,-0.137,0.003,-0.054,0.017,-0.125,0.021,-0.053,-0.144,-0.062,0.095,-0.237,-0.32,0.201,-0.017,-0.028]],"b":[-1.268,0.41,1.04,-1.398,-0.108,-1.041,-0.026,-0.582,-1.027,4.0],"v":{"anna":[0.067,-0.193,0.02,-0.013,-0.214,-0.115,0.176,-0.209,-0.546,0.407,-0.026,0.155,0.207,0.08,0.22,0.497,0.083,0.132,0.329,-0.259,0.628,-0.362,0.017,0.739,0.033,-0.436,0.209,-0.799,0.028,0.263,-0.308,-0.033],"george":[0.097,-0.02,0.096,-0.143,-0.118,-0.133,0.227,-0.228,-0.533,0.463,0.015,0.212,0.259,0.018,0.429,0.37,0.364,0.223,-0.089,-0.488,0.484,-0.258,0.145,0.376,0.181,-0.193,0.272,-0.823,-0.368,0.4,-0.178,-0.105]},"head":23},"Bold":{"w":[[-0.091,0.281,0.4,-0.538,-0.262,0.456,-0.6,0.304,-0.574,0.217,0.119,-0.41,0.533,-0.494,-0.055,0.305,-0.37,0.433,-0.112,0.047,0.106,0.132,-0.042,-0.118,-0.398,-0.265,0.209,0.085,-0.13,0.206,0.277,0.329],[0.002,0.348,-0.017,-0.463,0.066,0.223,0.888,-0.031,-0.548,0.223,0.019,0.019,0.219,-0.641,0.669,-0.088,-0.027,-0.412,-0.01,0.189,0.109,0.143,0.155,-0.012,0.483,0.216,-0.304,0.56,0.014,0.252,-0.108,-0.579],[0.469,-0.537,0.452,0.265,0.01,0.329,0.325,-0.148,0.158,-0.328,-0.169,-0.314,0.558,-0.41,-0.653,-0.642,0.462,0.233,-0.112,0.173,0.014,-0.327,0.142,0.193,0.318,0.252,-0.344,-0.029,0.344,-0.021,-0.037,0.106],[-0.005,-0.171,-0.045,-0.489,-0.147,0.065,0.373,0.307,0.515,-0.019,-0.033,-0.075,0.224,-0.093,-0.064,0.378,0.053,0.359,0.113,-0.299,-0.477,0.076,-0.104,0.071,-0.5,-0.155,0.91,-0.181,0.205,0.569,0.281,0.071],[-0.052,-0.223,-0.056,0.622,0.074,-0.27,-0.763,-0.218,0.458,-0.25,0.053,0.268,-0.321,0.583,-0.226,-0.003,0.031,0.124,0.2,-0.511,-0.005,-0.394,0.064,0.083,-0.037,0.155,0.771,-0.257,-0.123,-0.8,-0.101,0.06],[0.013,0.647,-0.184,0.467,-0.096,-0.3,-0.406,0.073,-0.441,-0.344,0.087,-0.185,-0.318,0.632,0.888,-0.114,-0.065,-0.493,-0.06,0.228,0.212,0.154,-0.378,-0.16,-0.059,0.096,-0.296,0.228,0.428,-0.656,0.39,0.131],[-0.043,0.192,-0.199,-0.325,0.313,-0.112,-0.366,-0.206,-0.124,0.097,-0.143,0.123,-0.067,-0.163,0.336,0.099,-0.073,-0.05,0.061,0.156,0.281,0.016,-0.033,-0.019,0.584,0.013,0.296,-0.034,-0.59,0.683,0.027,-0.16],[-0.132,-0.611,-0.196,-0.208,0.032,-0.08,-0.115,-0.441,0.875,0.402,0.19,0.43,-0.074,-0.002,-0.425,-0.118,0.058,-0.188,0.062,0.116,-0.085,0.286,0.27,-0.094,0.066,-0.13,-0.428,-0.147,-0.111,-0.061,-0.506,-0.004],[-0.139,-0.144,-0.31,0.22,-0.019,-0.317,0.207,0.331,0.038,-0.123,-0.02,0.166,-0.836,0.308,-0.471,0.061,-0.199,0.085,-0.047,-0.001,-0.175,0.063,-0.105,0.045,-0.37,-0.14,-0.939,0.022,0.25,-0.345,-0.186,0.073],[-0.022,0.217,0.155,0.45,0.03,0.007,0.457,0.028,-0.355,0.124,-0.103,-0.021,0.081,0.281,0.0,0.121,0.129,-0.092,-0.095,-0.097,0.021,-0.15,0.033,0.01,-0.087,-0.042,0.125,-0.246,-0.286,0.172,-0.037,-0.029]],"b":[-1.247,0.386,0.812,-1.49,-0.013,-1.17,0.073,-0.562,-0.701,3.912],"v":{"anna":[0.094,-0.191,-0.012,-0.0,-0.271,-0.098,0.094,-0.185,-0.613,0.335,-0.029,0.1,0.273,0.086,0.164,0.51,0.01,0.06,0.305,-0.274,0.64,-0.43,0.028,0.797,0.022,-0.486,0.161,-0.8,0.019,0.263,-0.388,-0.067],"george":[0.035,-0.067,0.011,-0.092,-0.168,-0.121,0.204,-0.248,-0.518,0.421,0.036,0.174,0.352,0.009,0.36,0.343,0.265,0.123,-0.194,-0.54,0.501,-0.3,0.108,0.26,0.194,-0.182,0.276,-0.76,-0.378,0.395,-0.271,-0.174]},"head":23}};
//             cat           hot           cup           bed            big            see           day            go            moon         the rest
const VOWEL = [[255,102,92],[255,150,54],[247,200,52],[246,112,186],[92,198,240],[52,132,240],[146,114,246],[128,206,82],[36,186,150],[184,191,212]];
function tint(font, voice, l) {
  const { w, b, v } = SOUND[font], m = v[voice], p = w.map((r, k) => r.reduce((s, x, i) => s + x * (l[i] - m[i]), b[k]))
   , top = Math.max(...p), q = p.map(x => Math.exp(x - top)), n = q.reduce((a, x) => a + x, 0);
  return [0, 1, 2].map(c => q.reduce((a, x, k) => a + x * VOWEL[k][c], 0) / n);
}
// once a sentence is spoken: the likeliest path through its words, each cut then moved to the quietest moment within 50 ms
function cuts(c, K) {
  const T = c.a.length; if (T < K || !K) return null;
  const E = (t, k) => Math.log((c.a[t][k] || 0) + .02), D = Array(K).fill(-1e9), B = []; D[0] = E(0, 0);
  for (let t = 1; t < T; t++) { B[t] = []; for (let k = K - 1; k >= 0; k--) { const up = k ? D[k - 1] : -1e9; B[t][k] = up > D[k]; D[k] = Math.max(D[k], up) + E(t, k); } }
  const at = [0]; for (let t = T - 1, k = K - 1; t > 0; t--) if (B[t][k]) at[k--] = t * 8;
  const db = i => 20 * Math.log10(c.env[i >> 3][8 + (i & 7)] + 1e-3);
  for (let k = 1; k < K; k++) { let best = 1e9, x = at[k]; for (let i = Math.max(at[k - 1] + 2, x - 5); i <= Math.min(T * 8 - 1, x + 5); i++) { const q = db(i) + .5 * Math.abs(i - x); if (q < best) { best = q; at[k] = i; } } }
  return at;
}
const fonts = {}, cache = new Map();
let now = 0;
const post = (m, t) => self.postMessage(m, t || []);
const chan = new MessageChannel(); let wake; chan.port1.onmessage = () => wake();
const breathe = () => new Promise(r => { wake = r; chan.port2.postMessage(0); });   // lets a newer request in

function table(buf) {
  const d = new DataView(buf), n = d.getUint16(4);
  for (let i = 0; i < n; i++) { const p = 12 + 16 * i;
    if (d.getUint32(p) === 0x50545453) { const o = d.getUint32(p + 8), h = d.getUint32(o + 4, true);
      return { o: o + 8 + h, H: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 8, h))) }; } }
  throw Error('This font has no voice inside.');
}

async function open(buf) {
  const { o, H } = table(buf), at = (p, n) => new Uint8Array(buf, o + p, n);
  const x = (await WebAssembly.instantiate(at(...H.wasm), {})).instance.exports, f = { H, x };
  const f32 = (p, n) => new Float32Array(x.memory.buffer, p, n);
  const up = u => { const p = x.alloc(u.byteLength); new Uint8Array(x.memory.buffer).set(new Uint8Array(u.buffer, u.byteOffset, u.byteLength), p); return p; };
  const ptr = [];
  // int8 weights are unpacked through one reusable scratch buffer
  const big = Math.max(...H.t.map(([r, c, k]) => k ? 4 * r + r * c : 0), ...Object.values(H.voices).map(([n, dh]) => (4 + dh) * H.cfg[2] * 2 * H.cfg[4] * n)), scratch = x.alloc(big);
  const load = (p, n) => new Uint8Array(x.memory.buffer).set(at(p, n), scratch);
  for (const [r, c, k, p] of H.t) { const q = x.alloc(r * c * 4 + 16); ptr.push(q);
    if (k) { load(p, 4 * r + r * c); x.unpack(scratch, scratch + 4 * r, q, r, c); } else new Uint8Array(x.memory.buffer).set(at(p, 4 * r), q); }
  x.init(up(new Int32Array(H.cfg)), up(new Int32Array(ptr)));
  const [, , L, , G] = H.cfg, cap = H.cfg[13], ids = x.alloc(4096), lat = x.alloc(128);
  f.voice = v => { const [n, dh, p] = H.voices[v], R = L * 2 * G * n; load(p, (4 + dh) * R); let i = 0;
    for (let l = 0; l < L; l++) for (let k = 0; k < 2; k++) for (let g = 0; g < G; g++, i += n) x.unpack(scratch + 4 * i, scratch + 4 * R + i * dh, x.kv(l, k) + g * cap * dh * 4, n, dh);
    x.setpos(n); };
  f.text = t => { new Int32Array(x.memory.buffer, ids, t.length).set(t); x.text(ids, t.length); };
  f.frame = (prev, noise) => { if (prev) f32(lat, 32).set(prev); if (noise) f32(x.latp(), 32).set(noise); return x.frame(lat, prev ? 0 : 1, noise ? 1 : 0); };
  f.latent = () => f32(x.latp(), 32).slice();
  f.att = (n, h) => f32(x.attp() + h * 2048, n);
  f.decode = l => { f32(lat, 32).set(l); x.decode(lat); return f32(x.pcmp(), 1920).slice(); };
  // tokenizer: best-scoring split of each word (SentencePiece unigram)
  const V = new Map(); let long = 1;
  JSON.parse(new TextDecoder().decode(at(...H.vocab))).forEach(([p, s], i) => { V.set(p, [i, s]); if (p.length > long) long = p.length; });
  f.tokens = w => { w = '▁' + w; const n = w.length, best = Array(n + 1).fill(-1e9), back = []; best[0] = 0;
    for (let i = 0; i < n; i++) { if (best[i] < -1e8) continue;
      for (let j = i + 1; j <= Math.min(n, i + long); j++) { const v = V.get(w.slice(i, j)); if (v && v[0] > 3 && best[i] + v[1] > best[j]) { best[j] = best[i] + v[1]; back[j] = [i, [v[0]]]; } }
      if (best[i] - 30 > best[i + 1]) { best[i + 1] = best[i] - 30; back[i + 1] = [i, [...new TextEncoder().encode(w[i])].map(b => 4 + b)]; } }
    const out = []; for (let j = n; j > 0; j = back[j][0]) out.unshift(...back[j][1]); return out; };
  return f;
}

const END = /[.!?…]["')\]]*$/, TITLE = /^(Mr|Mrs|Ms|Dr|Prof|St|vs|e\.g|i\.e)\.$/i;
// sentences are generated one by one, each one continuing the sound of the one before
function sentences(f, words) {
  const out = []; let cur = null;
  words.forEach((w, i) => {
    let t = w.t.replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”«»]/g, '"').replace(/[^\x21-\x7e\u00c0-\u024f…]/g, '');
    if (!/[\p{L}\p{N}]/u.test(t)) { if (cur && /[.!?]/.test(t)) { cur.w.push({ i, t: '' }); cur.close = t[0]; out.push(cur); cur = null; } else if (cur && t) cur.w.push({ i, t }); return; }   // a lone dash is read too
    cur ??= { w: [], n: 0 }; const k = f.tokens(t).length; cur.w.push({ i, t }); cur.n += k;
    if ((END.test(t) && !TITLE.test(t)) || cur.n > 44 || (cur.n > 28 && /[,;:]$/.test(t))) { out.push(cur); cur = null; }
  });
  if (cur) out.push(cur);
  for (const s of out) { const v = s.w.filter(w => w.t); v[0].t = v[0].t.replace(/\p{L}/u, c => c.toUpperCase());
    const l = v[v.length - 1]; if (s.close) l.t = l.t.replace(/[,;:-]+$/, '') + s.close; else if (!END.test(l.t)) l.t = l.t.replace(/[,;:-]+$/, '') + '.';
    s.tok = []; s.of = []; s.nth = []; s.v = v; v.forEach((w, n) => { for (const k of f.tokens(w.t)) { s.tok.push(k); s.of.push(w); s.nth.push(n); } });
    s.count = v.length; }
  return out;
}

function noise(seed) { let a = seed >>> 0; const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return Float32Array.from({ length: 32 }, () => Math.sqrt(-.6 * Math.log(1 - u())) * Math.cos(6.283185307 * u())); }   // variance 0.3

// quick: while typing, the words already spoken stay as they are and only the last ones are made again
let tip = null;
function reuse(base, s) {
  if (!tip || tip.base !== base) return 0;
  let p = 0; while (p < s.w.length && p < tip.w.length && s.w[p].t === tip.w[p].t) p++;
  if (p < 2) return 0;
  const from = s.w[p - 1].i - s.w[0].i, j = tip.c.w.findIndex(w => w >= from);
  return j < 6 ? 0 : j;
}
async function say(m) {
  const f = fonts[m.font]; if (!f) return;
  const S = sentences(f, m.words); let key = [m.font, m.voice, m.seed].join(), prev = null, at = 0, rough = false;
  for (let si = 0; si < S.length; si++) {
    const s = S[si], base = key; key += '¶' + s.w.map(w => w.t).join(' '); let c = cache.get(key); if (c && c.quick && !m.quick) c = null;
    const send = j => { const p = c.pcm[j].slice(), e = c.env[j].slice(); post({ type: 'frame', id: m.id, i: at + j, w: s.w[0].i + c.w[j], pcm: p, env: e, col: tint(m.font, m.voice, c.lat[j]) }, [p.buffer, e.buffer]); };
    if (c) { cache.delete(key); cache.set(key, c); for (let j = 0; j < c.lat.length; j++) send(j); }
    else {
      const cut = m.quick ? reuse(base, s) : 0, old = cut && tip.c, take = k => cut ? old[k].slice(0, cut) : [];
      c = { lat: take('lat'), pcm: take('pcm'), env: take('env'), w: take('w'), a: take('a'), quick: cut > 0 }; f.voice(m.voice); f.x.resetdec();
      for (let j = 0; j < cut; j++) send(j);
      const tok = prev ? [...prev.tok, ...s.tok] : s.tok, off = tok.length - s.tok.length; f.text(tok);
      const L = [...(prev ? prev.c.lat : []), ...c.lat]; let last = null;   // sound so far: fed back as context, not made again
      if (L.length) { for (let j = 0; j < L.length; j++) { f.frame(j ? L[j - 1] : null, null); if (j % 16 === 15) { await breathe(); if (now !== m.id) return; } }
        for (const l of L.slice(-12)) f.decode(l); last = L[L.length - 1]; }
      const tail = s.count <= 4 ? 5 : 3, max = Math.ceil((s.tok.length / 3 + 2) * 12.5); let eos = -1, cur = cut ? c.w[cut - 1] : 0, lo = 0, hi = 0;
      const rel = s.of.map(w => w.i - s.w[0].i);
      for (let j = cut; j < max; j++) {
        const e = f.frame(last, noise(m.seed * 7919 + si * 104729 + j * 31 + 1)); if (e > -1 && eos < 0 && j >= 6) eos = j; if (eos >= 0 && j >= eos + tail) break;
        const l = last = f.latent(), A = f.att(tok.length, SOUND[m.font].head); let b = off; for (let k = off; k < tok.length; k++) if (A[k] > A[b]) b = k;
        if (rel[b - off] > cur) { const nx = rel.filter(r => r > cur); cur = Math.min(rel[b - off], nx[Math.min(nx.length - 1, 4)]); }
        const pcm = f.decode(l), env = new Float32Array(24);   // exactly what the model made: nothing here may change pcm
        for (let k = 0; k < 1920; k++) { const y = pcm[k]; lo += (y - lo) * .145; hi += (y - hi) * .54; const q = k / 240 | 0, h = y - hi; env[q] += lo * lo; env[8 + q] += y * y; env[16 + q] += h * h; }
        for (let k = 0; k < 24; k++) env[k] = Math.sqrt(env[k] / 240);
        c.lat.push(l); c.pcm.push(pcm); c.env.push(env); c.w.push(cur); const row = new Float32Array(s.count); for (let k = off; k < tok.length; k++) row[s.nth[k - off]] += A[k]; c.a.push(row); send(j);
        await breathe(); if (now !== m.id) return;   // unfinished sentences are not kept
      }
      if (cache.size > 60) cache.delete(cache.keys().next().value); cache.set(key, c);
    }
    const cu = c.cut ??= cuts(c, s.count); if (cu) post({ type: 'cut', id: m.id, words: s.v.map((w, k) => [w.i, at * 8 + cu[k], (at + (k + 1 < s.count ? 0 : c.lat.length)) * 8 + (cu[k + 1] ?? 0)]) });
    if (si === S.length - 1) tip = { base, w: s.w, c };
    rough ||= !!c.quick;
    at += c.lat.length; prev = { tok: s.tok, c };
  }
  post({ type: 'done', id: m.id, n: at, quick: rough });
}

let line = Promise.resolve();
self.onmessage = ({ data: m }) => {
  if (m.type === 'font') line = line.then(async () => { const f = fonts[m.name] = await open(m.buf); post({ type: 'ready', name: m.name, voices: Object.keys(f.H.voices), params: f.H.params }); }).catch(e => post({ type: 'error', message: String(e.message || e) }));
  if (m.type === 'hush') now = m.id;
  if (m.type === 'say') { now = m.id; line = line.then(() => now === m.id ? say(m) : 0).catch(e => post({ type: 'error', message: String(e.message || e) })); }
};
