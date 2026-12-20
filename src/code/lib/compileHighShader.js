function compileHighShader({ template, bits }) {
  let cacheId = generateCacheId(template, bits);
  if (shaderCacheMap[cacheId]) return shaderCacheMap[cacheId];
  let { vertex, fragment } = compileInputsAndOutputs(template, bits);
  shaderCacheMap[cacheId] = compileBits(vertex, fragment, bits);
  return shaderCacheMap[cacheId];
}
function compileHighShaderGl({ template, bits }) {
  let cacheId = generateCacheId(template, bits);
  if (!shaderCacheMap[cacheId]) {
    shaderCacheMap[cacheId] = compileBits(template.vertex, template.fragment, bits);
  }
  return shaderCacheMap[cacheId];
}
function compileInputsAndOutputs(template, bits) {
  let vertexBits = bits.map((bit) => bit.vertex).filter((candidate) => !!candidate);
  let fragmentBits = bits.map((bit) => bit.fragment).filter((candidate) => !!candidate);
  let vertex = compileInputs(vertexBits, template.vertex, true);
  vertex = compileOutputs(vertexBits, vertex);
  let fragment = compileInputs(fragmentBits, template.fragment, true);
  return { vertex, fragment };
}
function generateCacheId(template, bits) {
  return (
    bits
      .map((bit) => {
        if (!bitCacheMap.has(bit)) {
          bitCacheMap.set(bit, bitCacheId++);
        }
        return bitCacheMap.get(bit);
      })
      .sort((first, second) => first - second)
      .join("-") +
    template.vertex +
    template.fragment
  );
}
function compileBits(vertex, fragment, bits) {
  let vertexHooks = compileHooks(vertex);
  let fragmentHooks = compileHooks(fragment);
  bits.forEach((bit) => {
    addBits(bit.vertex, vertexHooks, bit.name);
    addBits(bit.fragment, fragmentHooks, bit.name);
  });
  return { vertex: injectBits(vertex, vertexHooks), fragment: injectBits(fragment, fragmentHooks) };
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
