function getDefaultForceAllocation() {
  glUploadVideoResource ?? (glUploadVideoResource = isSafari());
  return glUploadVideoResource;
}
var glUploadVideoResource;
var isSafariBrowser;
var initGlUploadVideoResource = __esm(() => {
  "use strict";

  initIsSafari();
  initGlUploadImageResource();
  __name(getDefaultForceAllocation, "getDefaultForceAllocation");
  isSafariBrowser = {
    id: "video",
    upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation = getDefaultForceAllocation()) {
      if (!source.isValid) {
        let target = targetOverride ?? glTexture.target;
        gl.texImage2D(target, 0, glTexture.internalFormat, 1, 1, 0, glTexture.format, glTexture.type, null);
        return;
      }
      glUploadImageResource.upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation);
    },
  };
});
