function createGlUploadCubeTextureResource(uploaders) {
  return {
    id: "cube",
    upload(source, glTexture, gl, webGLVersion) {
      let faces = source.faces;
      for (let faceIndex = 0; faceIndex < glCubeFaceOrder.length; faceIndex++) {
        let faceName = glCubeFaceOrder[faceIndex];
        let face = faces[faceName];
        if (!face.resource) continue;
        (uploaders[face.uploadMethodId] || uploaders.image).upload(
          face,
          glTexture,
          gl,
          webGLVersion,
          GL_TARGETS.TEXTURE_CUBE_MAP_POSITIVE_X + faceIndex,
          (glTexture._layerInitMask & (1 << faceIndex)) === 0,
        );
        glTexture._layerInitMask |= 1 << faceIndex;
      }
      glTexture.width = source.pixelWidth;
      glTexture.height = source.pixelHeight;
    },
  };
}
var glCubeFaceOrder;
var initGlUploadCubeTextureResource = __esm(() => {
  "use strict";

  initGlConst();
  glCubeFaceOrder = ["right", "left", "top", "bottom", "front", "back"];
  __name(createGlUploadCubeTextureResource, "createGlUploadCubeTextureResource");
});
