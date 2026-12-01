function getAdjustedBlendModeBlend(i, e) {
  return (e.alphaMode === "no-premultiply-alpha" && BLEND_TO_NPM[i]) || i;
}
var initGetAdjustedBlendModeBlend = __esm(() => {
  "use strict";

  initStencilModes();
  __name(getAdjustedBlendModeBlend, "getAdjustedBlendModeBlend");
});
