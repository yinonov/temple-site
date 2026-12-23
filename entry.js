
import { preload, startBar, catchEarlyPress } from "./boot.js";
const hasWebGL = (() => {
  try {
    const c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext(); // give the probe's context back
    return Boolean(gl);
  } catch { return false; }
})();

if (hasWebGL) { preload(); startBar(); catchEarlyPress(); }
await import(hasWebGL ? "./main.js" : "./fallback.js");
