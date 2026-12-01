function mapWebGLBlendModesToPixi(i) {
  let e = {};
  e.normal = [i.ONE, i.ONE_MINUS_SRC_ALPHA];
  e.add = [i.ONE, i.ONE];
  e.multiply = [i.DST_COLOR, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA];
  e.screen = [i.ONE, i.ONE_MINUS_SRC_COLOR, i.ONE, i.ONE_MINUS_SRC_ALPHA];
  e.none = [0, 0];
  e["normal-npm"] = [i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA];
  e["add-npm"] = [i.SRC_ALPHA, i.ONE, i.ONE, i.ONE];
  e["screen-npm"] = [i.SRC_ALPHA, i.ONE_MINUS_SRC_COLOR, i.ONE, i.ONE_MINUS_SRC_ALPHA];
  e.erase = [i.ZERO, i.ONE_MINUS_SRC_ALPHA];
  if (!(i instanceof DOMAdapter.get().getWebGLRenderingContext())) {
    e.min = [i.ONE, i.ONE, i.ONE, i.ONE, i.MIN, i.MIN];
    e.max = [i.ONE, i.ONE, i.ONE, i.ONE, i.MAX, i.MAX];
  } else {
    let r = i.getExtension("EXT_blend_minmax");
    if (r) {
      e.min = [i.ONE, i.ONE, i.ONE, i.ONE, r.MIN_EXT, r.MIN_EXT];
      e.max = [i.ONE, i.ONE, i.ONE, i.ONE, r.MAX_EXT, r.MAX_EXT];
    }
  }
  return e;
}
var initMapWebGLBlendModesToPixi = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(mapWebGLBlendModesToPixi, "mapWebGLBlendModesToPixi");
});
