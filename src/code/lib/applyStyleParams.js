function applyStyleParams(i, e, t, r, a, s, o, d) {
  let c = s;
  if (!d || i.addressModeU !== "repeat" || i.addressModeV !== "repeat" || i.addressModeW !== "repeat") {
    let f = wrapModeToGlAddress[o ? "clamp-to-edge" : i.addressModeU];
    let l = wrapModeToGlAddress[o ? "clamp-to-edge" : i.addressModeV];
    let b = wrapModeToGlAddress[o ? "clamp-to-edge" : i.addressModeW];
    e[a](c, e.TEXTURE_WRAP_S, f);
    e[a](c, e.TEXTURE_WRAP_T, l);
    if (e.TEXTURE_WRAP_R) {
      e[a](c, e.TEXTURE_WRAP_R, b);
    }
  }
  if (!d || i.magFilter !== "linear") {
    e[a](c, e.TEXTURE_MAG_FILTER, scaleModeToGlFilter[i.magFilter]);
  }
  if (t) {
    if (!d || i.mipmapFilter !== "linear") {
      let f = mipmapScaleModeToGlFilter[i.minFilter][i.mipmapFilter];
      e[a](c, e.TEXTURE_MIN_FILTER, f);
    }
  } else e[a](c, e.TEXTURE_MIN_FILTER, scaleModeToGlFilter[i.minFilter]);
  if (r && i.maxAnisotropy > 1) {
    let f = Math.min(i.maxAnisotropy, e.getParameter(r.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    e[a](c, r.TEXTURE_MAX_ANISOTROPY_EXT, f);
  }
  if (i.compare) {
    e[a](c, e.TEXTURE_COMPARE_FUNC, compareModeToGlCompare[i.compare]);
    e[a](c, e.TEXTURE_COMPARE_MODE, e.COMPARE_REF_TO_TEXTURE);
  } else {
    if (!d) {
      e[a](c, e.TEXTURE_COMPARE_MODE, e.NONE);
    }
  }
}
var initApplyStyleParams = __esm(() => {
  "use strict";

  initPixiToGlMaps();
  __name(applyStyleParams, "applyStyleParams");
});
