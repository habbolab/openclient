var BLEND_TO_NPM;
var STENCIL_MODES;
var initStencilModes = __esm(() => {
  "use strict";

  BLEND_TO_NPM = { normal: "normal-npm", add: "add-npm", screen: "screen-npm" };
  STENCIL_MODES = ((stencilModes) => {
    stencilModes[(stencilModes.DISABLED = 0)] = "DISABLED";
    stencilModes[(stencilModes.RENDERING_MASK_ADD = 1)] = "RENDERING_MASK_ADD";
    stencilModes[(stencilModes.MASK_ACTIVE = 2)] = "MASK_ACTIVE";
    stencilModes[(stencilModes.INVERSE_MASK_ACTIVE = 3)] = "INVERSE_MASK_ACTIVE";
    stencilModes[(stencilModes.RENDERING_MASK_REMOVE = 4)] = "RENDERING_MASK_REMOVE";
    stencilModes[(stencilModes.NONE = 5)] = "NONE";
    return stencilModes;
  })(STENCIL_MODES || {});
});
