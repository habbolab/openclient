function ensurePrecision(source, options, isFragment) {
  let maxSupportedPrecision = isFragment ? options.maxSupportedFragmentPrecision : options.maxSupportedVertexPrecision;
  if (source.substring(0, 9) !== "precision") {
    let requestedPrecision = isFragment ? options.requestedFragmentPrecision : options.requestedVertexPrecision;
    if (requestedPrecision === "highp" && maxSupportedPrecision !== "highp") {
      requestedPrecision = "mediump";
    }
    source = `precision ${requestedPrecision} float;
${source}`;
  } else if (maxSupportedPrecision !== "highp" && source.substring(0, 15) === "precision highp") {
    source = source.replace("precision highp", "precision mediump");
  }
  let fragmentPrecision = options.maxSupportedFragmentPrecision === "highp" ? "highp" : "mediump";
  return ensureSamplerPrecision(source, fragmentPrecision);
}
function ensureSamplerPrecision(source, defaultPrecision) {
  let declaredSamplers = new Set();
  let precisionDeclarations = "";
  for (let [, samplerType] of source.matchAll(samplerPrecisionRx)) declaredSamplers.add(samplerType);
  for (let [, samplerType] of source.matchAll(samplerUniformRx))
    if (!declaredSamplers.has(samplerType)) {
      declaredSamplers.add(samplerType);
      precisionDeclarations += `precision ${defaultSamplerPrecisions[samplerType] ?? defaultPrecision} ${samplerType};
`;
    }
  return precisionDeclarations + source;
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
