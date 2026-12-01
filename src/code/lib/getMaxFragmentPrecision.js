function getMaxFragmentPrecision() {
  if (!maxFragmentPrecision) {
    maxFragmentPrecision = "mediump";
    let i = getTestContext();
    if (i && i.getShaderPrecisionFormat) {
      maxFragmentPrecision = i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision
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
