function compileHighShader({ template: i, bits: e }) {
  let t = generateCacheId(i, e);
  if (shaderCacheMap[t]) return shaderCacheMap[t];
  let { vertex: r, fragment: a } = compileInputsAndOutputs(i, e);
  shaderCacheMap[t] = compileBits(r, a, e);
  return shaderCacheMap[t];
}
function compileHighShaderGl({ template: i, bits: e }) {
  let t = generateCacheId(i, e);
  if (!shaderCacheMap[t]) {
    shaderCacheMap[t] = compileBits(i.vertex, i.fragment, e);
  }
  return shaderCacheMap[t];
}
function compileInputsAndOutputs(i, e) {
  let t = e.map((o) => o.vertex).filter((o) => !!o);
  let r = e.map((o) => o.fragment).filter((o) => !!o);
  let a = compileInputs(t, i.vertex, true);
  a = compileOutputs(t, a);
  let s = compileInputs(r, i.fragment, true);
  return { vertex: a, fragment: s };
}
function generateCacheId(i, e) {
  return (
    e
      .map((t) => {
        if (!bitCacheMap.has(t)) {
          bitCacheMap.set(t, bitCacheId++);
        }
        return bitCacheMap.get(t);
      })
      .sort((t, r) => t - r)
      .join("-") +
    i.vertex +
    i.fragment
  );
}
function compileBits(i, e, t) {
  let r = compileHooks(i);
  let a = compileHooks(e);
  t.forEach((s) => {
    addBits(s.vertex, r, s.name);
    addBits(s.fragment, a, s.name);
  });
  return { vertex: injectBits(i, r), fragment: injectBits(e, a) };
}
var shaderCacheMap;
var bitCacheMap;
var bitCacheId;
var initCompileHighShader = __esm(() => {
  "use strict";

  initAddBits();
  initCompileHooks();
  initExtractInputs();
  initExtractOutputs();
  initInjectBits();
  shaderCacheMap = Object.create(null);
  bitCacheMap = new Map();
  bitCacheId = 0;
  __name(compileHighShader, "compileHighShader");
  __name(compileHighShaderGl, "compileHighShaderGl");
  __name(compileInputsAndOutputs, "compileInputsAndOutputs");
  __name(generateCacheId, "generateCacheId");
  __name(compileBits, "compileBits");
});
