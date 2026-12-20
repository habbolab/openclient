function mapWebGLBlendModesToPixi(gl) {
  let blendModes = {};
  blendModes.normal = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA];
  blendModes.add = [gl.ONE, gl.ONE];
  blendModes.multiply = [gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA];
  blendModes.screen = [gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA];
  blendModes.none = [0, 0];
  blendModes["normal-npm"] = [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA];
  blendModes["add-npm"] = [gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE];
  blendModes["screen-npm"] = [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA];
  blendModes.erase = [gl.ZERO, gl.ONE_MINUS_SRC_ALPHA];
  if (!(gl instanceof DOMAdapter.get().getWebGLRenderingContext())) {
    blendModes.min = [gl.ONE, gl.ONE, gl.ONE, gl.ONE, gl.MIN, gl.MIN];
    blendModes.max = [gl.ONE, gl.ONE, gl.ONE, gl.ONE, gl.MAX, gl.MAX];
  } else {
    let extension = gl.getExtension("EXT_blend_minmax");
    if (extension) {
      blendModes.min = [gl.ONE, gl.ONE, gl.ONE, gl.ONE, extension.MIN_EXT, extension.MIN_EXT];
      blendModes.max = [gl.ONE, gl.ONE, gl.ONE, gl.ONE, extension.MAX_EXT, extension.MAX_EXT];
    }
  }
  return blendModes;
}
var initMapWebGLBlendModesToPixi = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(mapWebGLBlendModesToPixi, "mapWebGLBlendModesToPixi");
});
