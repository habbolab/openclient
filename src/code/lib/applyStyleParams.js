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
  let target = firstParam;
  if (
    !firstCreation ||
    style.addressModeU !== "repeat" ||
    style.addressModeV !== "repeat" ||
    style.addressModeW !== "repeat"
  ) {
    let glAddressU = wrapModeToGlAddress[forceClamp ? "clamp-to-edge" : style.addressModeU];
    let glAddressV = wrapModeToGlAddress[forceClamp ? "clamp-to-edge" : style.addressModeV];
    let glAddressW = wrapModeToGlAddress[forceClamp ? "clamp-to-edge" : style.addressModeW];
    gl[glFunctionName](target, gl.TEXTURE_WRAP_S, glAddressU);
    gl[glFunctionName](target, gl.TEXTURE_WRAP_T, glAddressV);
    if (gl.TEXTURE_WRAP_R) {
      gl[glFunctionName](target, gl.TEXTURE_WRAP_R, glAddressW);
    }
  }
  if (!firstCreation || style.magFilter !== "linear") {
    gl[glFunctionName](target, gl.TEXTURE_MAG_FILTER, scaleModeToGlFilter[style.magFilter]);
  }
  if (hasMipmaps) {
    if (!firstCreation || style.mipmapFilter !== "linear") {
      let glMinFilter = mipmapScaleModeToGlFilter[style.minFilter][style.mipmapFilter];
      gl[glFunctionName](target, gl.TEXTURE_MIN_FILTER, glMinFilter);
    }
  } else gl[glFunctionName](target, gl.TEXTURE_MIN_FILTER, scaleModeToGlFilter[style.minFilter]);
  if (anisotropicExt && style.maxAnisotropy > 1) {
    let anisotropy = Math.min(style.maxAnisotropy, gl.getParameter(anisotropicExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    gl[glFunctionName](target, anisotropicExt.TEXTURE_MAX_ANISOTROPY_EXT, anisotropy);
  }
  if (style.compare) {
    gl[glFunctionName](target, gl.TEXTURE_COMPARE_FUNC, compareModeToGlCompare[style.compare]);
    gl[glFunctionName](target, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  } else {
    if (!firstCreation && gl.TEXTURE_COMPARE_MODE) {
      gl[glFunctionName](target, gl.TEXTURE_COMPARE_MODE, gl.NONE);
    }
  }
}
var initApplyStyleParams = __esm(() => {
  "use strict";

  initPixiToGlMaps();
  __name(applyStyleParams, "applyStyleParams");
});
