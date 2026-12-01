function ensurePrecision(i, e, t) {
  let r = t ? e.maxSupportedFragmentPrecision : e.maxSupportedVertexPrecision;
  if (i.substring(0, 9) !== "precision") {
    let s = t ? e.requestedFragmentPrecision : e.requestedVertexPrecision;
    if (s === "highp" && r !== "highp") {
      s = "mediump";
    }
    i = `precision ${s} float;
${i}`;
  } else if (r !== "highp" && i.substring(0, 15) === "precision highp") {
    i = i.replace("precision highp", "precision mediump");
  }
  let a = e.maxSupportedFragmentPrecision === "highp" ? "highp" : "mediump";
  return ensureSamplerPrecision(i, a);
}
function ensureSamplerPrecision(i, e) {
  let t = new Set();
  let r = "";
  for (let [, a] of i.matchAll(samplerPrecisionRx)) t.add(a);
  for (let [, a] of i.matchAll(samplerUniformRx))
    if (!t.has(a)) {
      t.add(a);
      r += `precision ${defaultSamplerPrecisions[a] ?? e} ${a};
`;
    }
  return r + i;
}
var samplerUniformRx;
var samplerPrecisionRx;
var defaultSamplerPrecisions;
var initEnsurePrecision = __esm(() => {
  "use strict";

  samplerUniformRx = /\buniform\s+([iu]?sampler\w+)/g;
  samplerPrecisionRx = /\bprecision\s+\w+\s+([iu]?sampler\w+)\s*;/g;
  defaultSamplerPrecisions = { sampler2D: "lowp", samplerCube: "lowp" };
  __name(ensurePrecision, "ensurePrecision");
  __name(ensureSamplerPrecision, "ensureSamplerPrecision");
});
