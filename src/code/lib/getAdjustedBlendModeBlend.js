function getAdjustedBlendModeBlend(blendMode, textureSource) {
  return (textureSource.alphaMode === "no-premultiply-alpha" && BLEND_TO_NPM[blendMode]) || blendMode;
}
var initGetAdjustedBlendModeBlend = __esm(() => {
  "use strict";

  initStencilModes();
  __name(getAdjustedBlendModeBlend, "getAdjustedBlendModeBlend");
});
