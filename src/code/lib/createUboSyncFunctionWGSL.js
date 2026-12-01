function createUboSyncFunctionWGSL(i) {
  return compileBufferSync(i, uboSyncFunctionsWGSL, generateArraySyncWGSL);
}
var initCreateUboSyncFunctionWGSL = __esm(() => {
  "use strict";

  initCompileBufferSync();
  initLoopMatrix();
  initGenerateArraySyncWGSL();
  __name(createUboSyncFunctionWGSL, "createUboSyncFunctionWGSL");
});
