function applyStyleParams(
  style,
  gl,
  hasMipmaps,
  anisotropicExt,
  glFunctionName,
  firstParam,
  forceClamp,
  firstCreation,
) {
  let c = firstParam;
  if (
    !firstCreation ||
    style.addressModeU !== "repeat" ||
    style.addressModeV !== "repeat" ||
    style.addressModeW !== "repeat"
  ) {
    let f = wrapModeToGlAddress[forceClamp ? "clamp-to-edge" : style.addressModeU];
    let glAddressV = wrapModeToGlAddress[forceClamp ? "clamp-to-edge" : style.addressModeV];
    let glAddressW = wrapModeToGlAddress[forceClamp ? "clamp-to-edge" : style.addressModeW];
    gl[glFunctionName](c, gl.TEXTURE_WRAP_S, f);
    gl[glFunctionName](c, gl.TEXTURE_WRAP_T, glAddressV);
    if (gl.TEXTURE_WRAP_R) {
      gl[glFunctionName](c, gl.TEXTURE_WRAP_R, glAddressW);
    }
  }
  if (!firstCreation || style.magFilter !== "linear") {
    gl[glFunctionName](c, gl.TEXTURE_MAG_FILTER, scaleModeToGlFilter[style.magFilter]);
  }
  if (hasMipmaps) {
    if (!firstCreation || style.mipmapFilter !== "linear") {
      let f = mipmapScaleModeToGlFilter[style.minFilter][style.mipmapFilter];
      gl[glFunctionName](c, gl.TEXTURE_MIN_FILTER, f);
    }
  } else gl[glFunctionName](c, gl.TEXTURE_MIN_FILTER, scaleModeToGlFilter[style.minFilter]);
  if (anisotropicExt && style.maxAnisotropy > 1) {
    let f = Math.min(style.maxAnisotropy, gl.getParameter(anisotropicExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    gl[glFunctionName](c, anisotropicExt.TEXTURE_MAX_ANISOTROPY_EXT, f);
  }
  if (style.compare) {
    gl[glFunctionName](c, gl.TEXTURE_COMPARE_FUNC, compareModeToGlCompare[style.compare]);
    gl[glFunctionName](c, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  } else {
    if (!firstCreation) {
      gl[glFunctionName](c, gl.TEXTURE_COMPARE_MODE, gl.NONE);
    }
  }
}
var initApplyStyleParams = __esm(() => {
  "use strict";

  initPixiToGlMaps();
  __name(applyStyleParams, "applyStyleParams");
});
