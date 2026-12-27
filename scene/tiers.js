





export const TIERS = {
  high: { pixelRatioMax: 1.75, pixelBudgetMP: 2.2, shadowMap: 2048, post: "bloom", figureLod: { near: 14, mid: 45 }, lifeEffects: "all", textureSet: "2k", maxFigures: 20, maxCrowd: 200, aboveCrowd: 600, seen: 150, aliveRadius: 1 },
  medium: { pixelRatioMax: 1.5, pixelBudgetMP: 1.5, shadowMap: 2048, post: "none", figureLod: { near: 10, mid: 35 }, lifeEffects: "reduced", textureSet: "1k", maxFigures: 14, maxCrowd: 80, aboveCrowd: 300, seen: 70, aliveRadius: 1 },



  rich: { pixelRatioMax: 2, pixelBudgetMP: 1.7, shadowMap: 2048, post: "glow", figureLod: { near: 8, mid: 28 }, lifeEffects: "reduced", textureSet: "2k", maxFigures: 14, maxCrowd: 60, aboveCrowd: 200, seen: 60, aliveRadius: 1 },
  low: { pixelRatioMax: 1.0, pixelBudgetMP: 0.9, shadowMap: 0, post: "none", figureLod: { near: 6, mid: 25 }, lifeEffects: "minimal", textureSet: "1k", maxFigures: 12, maxCrowd: 40, aboveCrowd: 120, seen: 55, aliveRadius: 1 },
};


export function ringRadii(settings, mode = "walk") {
  const k = settings?.aliveRadius ?? 1;
  const seen = (settings?.seen ?? 90) * k;
  if (mode === "model") return { near: 0, mid: 0, seen, mode: "model" };
  return { near: (settings?.figureLod?.near ?? 14) * k, mid: (settings?.figureLod?.mid ?? 45) * k, seen, mode: "walk" };
}
const BELOW = { high: "medium", medium: "low", rich: "low" };
const LIFE = ["all", "reduced", "minimal"];









export function selectTier({ software = false, touch = false, minScreenSide = 1000, deviceMemoryGB, cores, saveData = false, probeFrameMs, override, gpu = "", dpr = 1 } = {}) {
  const pick = (name) => ({ name, settings: structuredClone(TIERS[name]) });
  if (override && TIERS[override]) return pick(override);
  if (software) return pick("low");
  if (touch && minScreenSide < 500) return pick("low");
  if (touch || minScreenSide < 700) {
    const tight = (deviceMemoryGB !== undefined && deviceMemoryGB <= 2) || probeFrameMs > 40 || saveData || (cores !== undefined && cores <= 4);
    return pick(tight ? "low" : "medium");
  }





  if (/\b(uhd|hd) graphics\b|radeon pro \d{3}/i.test(gpu)) return pick("medium");
  if (dpr >= 1.5 && /intel|uhd|iris|hd graphics|radeon pro \d{3}|radeon pro vega|geforce (mx|gt)/i.test(gpu)) return pick("medium");
  return pick(probeFrameMs > 25 ? "medium" : "high");
}






export const phoneLooksCapable = ({ touch = false, minScreenSide = 0, dpr = 1, deviceMemoryGB, saveData = false } = {}) =>
  touch && minScreenSide < 500 && !saveData && (deviceMemoryGB === undefined ? dpr >= 3 && minScreenSide >= 390 && minScreenSide !== 414 : deviceMemoryGB >= 8 && dpr >= 2.5);

const quantile = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };





export const pixelRatioFor = (settings, dpr, cssW, cssH) => Math.max(0.5, Math.min(dpr, settings.pixelRatioMax, Math.sqrt((settings.pixelBudgetMP * 1e6) / Math.max(1, cssW * cssH))));




















export function createGovernor(name, { windowMs = 2000, warmupMs = 1500, calibrateUntilMs = 12000, earlyWindowMs = 1000, slowMs, settings } = {}) {
  const rich = name === "rich";
  let limit = slowMs ?? (rich ? 22 : 36), idle = [], trial = null;
  const state = { name, settings: settings ? structuredClone(settings) : structuredClone(TIERS[name]), steps: [] };
  let stage = 0, windowStart = warmupMs, samples = [], settling = false, quiet = false;
  const record = (what, from, to) => { const s = { what, from, to }; state.steps.push(s); return s; };
  const [radius, post, pixels, shadow, lod, rigs, life, below] = [

    (s) => {
      const floor = 0.55, from = s.aliveRadius ?? 1;
      if (from <= floor + 1e-9) return null;
      s.aliveRadius = Math.max(floor, +(from * 0.8).toFixed(4));
      return record("radius", from, s.aliveRadius);
    },

    (s) => { // the rich tier keeps its picture's one target and drops the glow and the rays: nothing is compiled again
      const from = s.post, to = from === "glow" ? "hdr" : "none";
      if (from === "none" || from === "hdr") return null;
      s.post = to; return record("post", from, to);
    },
    (s, least = Math.max(0.6, 0.55 * TIERS[state.name].pixelRatioMax)) => { // pixel ratio, down to just over half of the tier's own
      const floor = least, next = Math.max(floor, s.pixelRatioMax * 0.85);
      if (next >= s.pixelRatioMax - 1e-9) return null;
      const from = s.pixelRatioMax; s.pixelRatioMax = next; s.pixelBudgetMP = Math.max(0.6, s.pixelBudgetMP * 0.85); return record("pixelRatio", from, next);
    },
    (s) => { // shadow map: 2048, 1024, 512, none. After the welcome lifts this stays, so the shade does not jump.
      if (quiet || s.shadowMap === 0) return null;
      const from = s.shadowMap; s.shadowMap = from > 512 ? from / 2 : 0; return record("shadowMap", from, s.shadowMap);
    },
    (s) => { if (s.figureLod.near <= 4) return null; const from = { ...s.figureLod }; s.figureLod = { near: from.near * 0.75, mid: from.mid * 0.75 }; return record("figureLod", from, s.figureLod); },

    (s) => { if (s.maxFigures <= 6) return null; const from = s.maxFigures; s.maxFigures = Math.max(6, Math.floor(from * 0.75)); return record("rigs", from, s.maxFigures); },
    (s) => { const i = LIFE.indexOf(s.lifeEffects); if (i >= LIFE.length - 1) return null; const from = s.lifeEffects; s.lifeEffects = LIFE[i + 1]; return record("lifeEffects", from, s.lifeEffects); },
    (s) => {
      if (quiet) return null; // the name the visitor arrived on is the name they keep
      const from = state.name, lower = TIERS[BELOW[from]];
      if (!lower) return null;
      state.name = BELOW[from];

      s.pixelRatioMax = Math.min(s.pixelRatioMax, lower.pixelRatioMax);
      s.pixelBudgetMP = Math.min(s.pixelBudgetMP, lower.pixelBudgetMP);
      s.shadowMap = Math.min(s.shadowMap, lower.shadowMap);
      s.post = lower.post === "none" ? "none" : s.post;
      s.figureLod = { near: Math.min(s.figureLod.near, lower.figureLod.near), mid: Math.min(s.figureLod.mid, lower.figureLod.mid) };
      s.lifeEffects = LIFE[Math.max(LIFE.indexOf(s.lifeEffects), LIFE.indexOf(lower.lifeEffects))];
      s.textureSet = lower.textureSet === "1k" ? "1k" : s.textureSet;
      s.maxFigures = Math.min(s.maxFigures, lower.maxFigures);
      s.maxCrowd = Math.min(s.maxCrowd, lower.maxCrowd);
      s.aboveCrowd = Math.min(s.aboveCrowd, lower.aboveCrowd);
      s.seen = Math.min(s.seen, lower.seen);
      s.aliveRadius = Math.min(s.aliveRadius ?? 1, lower.aliveRadius ?? 1);
      stage = 0; // the lower tier has its own floors to reach
      return record("tier", from, state.name);
    },
  ];
  const STAGES = rich
    ? [(s) => pixels(s, 1.45), radius, post, (s) => (s.shadowMap > 1024 ? shadow(s) : null), (s) => pixels(s, state.name === "rich" ? 1 : undefined), lod, rigs, life, shadow, below]
    : [radius, post, pixels, shadow, lod, rigs, life, below];
  function step() {
    while (stage < STAGES.length) {
      const taken = STAGES[stage](state.settings);
      if (taken) return taken;
      stage += 1;
    }
    return null;
  }
  return {
    state,

    settle() { quiet = true; },

    pace(ms) { if (rich && idle.length < 400) idle.push(ms); },
    feed(frameMs, elapsedMs) {
      if (elapsedMs < warmupMs) return null;
      samples.push(frameMs);
      const calibrating = elapsedMs < calibrateUntilMs, length = calibrating ? earlyWindowMs : windowMs;
      if (elapsedMs - windowStart < length) return null;
      const m = rich ? quantile(samples, 0.75) : median(samples);
      samples = []; windowStart = elapsedMs;
      if (idle.length >= 20 && quantile(idle, 0.1) > 28) limit = Math.max(limit, 36);
      idle.length = 0;
      if (!calibrating && settling) { settling = false; return null; }
      if (trial && state.settings.pixelRatioMax <= 1.46) { // the pixels' own steps are done: were they any use?
        const before = trial;
        trial = false;
        if (m > before.ms * 0.88 && limit < 36) {
          limit = 36;
          const from = state.settings.pixelRatioMax;
          Object.assign(state.settings, before.settings);
          stage = 1;
          settling = !calibrating;
          return [record("pixelRatio", from, before.settings.pixelRatioMax)];
        }
      }
      if (m <= limit) return null;
      if (rich && trial === null) trial = { ms: m, settings: { pixelRatioMax: state.settings.pixelRatioMax, pixelBudgetMP: state.settings.pixelBudgetMP } };
      settling = !calibrating;

      const n = calibrating ? Math.min(3, Math.max(1, Math.floor(m / limit))) : 1, taken = [];
      for (let k = 0; k < n; k += 1) { const t = step(); if (!t) break; taken.push(t); }
      return taken.length ? taken : null;
    },
  };
}


export function readDevice(renderer) {
  const gl = renderer.getContext(), info = gl.getExtension("WEBGL_debug_renderer_info");
  const params = new URLSearchParams(location.search);
  return {
    gpu: info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "",
    software: !!info && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))),
    touch: matchMedia("(pointer: coarse)").matches,
    minScreenSide: Math.min(screen.width, screen.height),
    dpr: window.devicePixelRatio || 1,
    deviceMemoryGB: navigator.deviceMemory,
    cores: navigator.hardwareConcurrency,
    saveData: Boolean(navigator.connection?.saveData),
    override: params.get("rich") === "1" ? "rich" : params.get("tier") ?? undefined,
  };
}
