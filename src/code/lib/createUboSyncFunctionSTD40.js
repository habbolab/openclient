function createUboSyncFunctionSTD40(uboElements) {
  return compileBufferSync(uboElements, uboSyncFunctionsSTD40, generateArraySyncSTD40);
}
var initCreateUboSyncFunctionSTD40 = __esm(() => {
  "use strict";

  initCompileBufferSync();
  initLoopMatrix();
  initGenerateArraySyncSTD40();
  __name(createUboSyncFunctionSTD40, "createUboSyncFunctionSTD40");
});
