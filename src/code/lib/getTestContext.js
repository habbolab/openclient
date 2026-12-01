function getTestContext() {
  if (!testContext || testContext?.isContextLost()) {
    testContext = DOMAdapter.get().createCanvas().getContext("webgl", {});
  }
  return testContext;
}
var testContext;
var initGetTestContext = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(getTestContext, "getTestContext");
});
