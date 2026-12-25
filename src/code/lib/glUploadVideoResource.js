var isSafariBrowser;
var glUploadVideoResource;
var initGlUploadVideoResource = __esm(() => {
  "use strict";

  initIsSafari();
  initGlUploadImageResource();
  isSafariBrowser = isSafari();
  glUploadVideoResource = {
    id: "video",
    upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation = isSafariBrowser) {
      if (!source.isValid) {
        let target = targetOverride ?? glTexture.target;
        gl.texImage2D(target, 0, glTexture.internalFormat, 1, 1, 0, glTexture.format, glTexture.type, null);
        return;
      }
      glUploadImageResource.upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation);
    },
  };
});
