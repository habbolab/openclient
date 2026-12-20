function getMaxFragmentPrecision() {
  if (!maxFragmentPrecision) {
    maxFragmentPrecision = "mediump";
    let testContext = getTestContext();
    if (testContext && testContext.getShaderPrecisionFormat) {
      maxFragmentPrecision = testContext.getShaderPrecisionFormat(testContext.FRAGMENT_SHADER, testContext.HIGH_FLOAT)
        .precision
        ? "highp"
        : "mediump";
    }
  }
  return maxFragmentPrecision;
}
var maxFragmentPrecision;
var initGetMaxFragmentPrecision = __esm(() => {
  "use strict";

  initGetTestContext();
  __name(getMaxFragmentPrecision, "getMaxFragmentPrecision");
});
