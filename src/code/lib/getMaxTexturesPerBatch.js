function getMaxTexturesPerBatch() {
  if (maxTexturesPerBatchCache) return maxTexturesPerBatchCache;
  let testContext = getTestContext();
  maxTexturesPerBatchCache = testContext.getParameter(testContext.MAX_TEXTURE_IMAGE_UNITS);
  maxTexturesPerBatchCache = checkMaxIfStatementsInShader(maxTexturesPerBatchCache, testContext);
  testContext.getExtension("WEBGL_lose_context")?.loseContext();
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
