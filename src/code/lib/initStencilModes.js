var BLEND_TO_NPM;
var STENCIL_MODES;
var initStencilModes = __esm(() => {
  "use strict";

  BLEND_TO_NPM = { normal: "normal-npm", add: "add-npm", screen: "screen-npm" };
  STENCIL_MODES = ((i) => {
    i[(i.DISABLED = 0)] = "DISABLED";
    i[(i.RENDERING_MASK_ADD = 1)] = "RENDERING_MASK_ADD";
    i[(i.MASK_ACTIVE = 2)] = "MASK_ACTIVE";
    i[(i.INVERSE_MASK_ACTIVE = 3)] = "INVERSE_MASK_ACTIVE";
    i[(i.RENDERING_MASK_REMOVE = 4)] = "RENDERING_MASK_REMOVE";
    i[(i.NONE = 5)] = "NONE";
    return i;
  })(STENCIL_MODES || {});
});
