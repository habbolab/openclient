function createUboSyncFunctionWGSL(uboElements) {
  return compileBufferSync(uboElements, uboSyncFunctionsWGSL, generateArraySyncWGSL);
}
var initCreateUboSyncFunctionWGSL = __esm(() => {
  "use strict";

  initCompileBufferSync();
  initLoopMatrix();
  initGenerateArraySyncWGSL();
  __name(createUboSyncFunctionWGSL, "createUboSyncFunctionWGSL");
});
