var __i_r;
var glUploadVideoResource;
var initGlUploadVideoResource = __esm(() => {
  "use strict";

  initIsSafari();
  initGlUploadImageResource();
  __i_r = isSafari();
  glUploadVideoResource = {
    id: "video",
    upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation = __i_r) {
      if (!source.isValid) {
        let target = targetOverride ?? glTexture.target;
        gl.texImage2D(target, 0, glTexture.internalFormat, 1, 1, 0, glTexture.format, glTexture.type, null);
        return;
      }
      ___ne.upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation);
    },
  };
});
