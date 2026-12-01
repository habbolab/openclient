function getMaxTexturesPerBatch() {
  if (maxTexturesPerBatchCache) return maxTexturesPerBatchCache;
  let i = getTestContext();
  maxTexturesPerBatchCache = i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS);
  maxTexturesPerBatchCache = checkMaxIfStatementsInShader(maxTexturesPerBatchCache, i);
  i.getExtension("WEBGL_lose_context")?.loseContext();
  return maxTexturesPerBatchCache;
}
var maxTexturesPerBatchCache;
var initGetMaxTexturesPerBatch = __esm(() => {
  "use strict";

  initGetTestContext();
  initMaxIfStatementsInShader();
  maxTexturesPerBatchCache = null;
  __name(getMaxTexturesPerBatch, "getMaxTexturesPerBatch");
});
