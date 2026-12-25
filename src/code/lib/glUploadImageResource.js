function uploadImageWebGL2(
  gl,
  target,
  glTexture,
  width,
  height,
  resourceWidth,
  resourceHeight,
  resource,
  sizeChanged,
  resourceCoversTexture,
) {
  if (!resourceCoversTexture) {
    if (sizeChanged) {
      gl.texImage2D(target, 0, glTexture.internalFormat, width, height, 0, glTexture.format, glTexture.type, null);
    }
    gl.texSubImage2D(target, 0, 0, 0, resourceWidth, resourceHeight, glTexture.format, glTexture.type, resource);
    return;
  }
  if (!sizeChanged) {
    gl.texSubImage2D(target, 0, 0, 0, glTexture.format, glTexture.type, resource);
    return;
  }
  gl.texImage2D(target, 0, glTexture.internalFormat, width, height, 0, glTexture.format, glTexture.type, resource);
}
function uploadImageWebGL1(
  gl,
  target,
  glTexture,
  width,
  height,
  resourceWidth,
  resourceHeight,
  resource,
  sizeChanged,
  resourceCoversTexture,
) {
  if (!resourceCoversTexture) {
    if (sizeChanged) {
      gl.texImage2D(target, 0, glTexture.internalFormat, width, height, 0, glTexture.format, glTexture.type, null);
    }
    gl.texSubImage2D(target, 0, 0, 0, glTexture.format, glTexture.type, resource);
    return;
  }
  if (!sizeChanged) {
    gl.texSubImage2D(target, 0, 0, 0, glTexture.format, glTexture.type, resource);
    return;
  }
  gl.texImage2D(target, 0, glTexture.internalFormat, glTexture.format, glTexture.type, resource);
}
var glUploadImageResource;
var initGlUploadImageResource = __esm(() => {
  "use strict";

  glUploadImageResource = {
    id: "image",
    upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation = false) {
      let target = targetOverride || glTexture.target;
      let pixelWidth = source.pixelWidth;
      let pixelHeight = source.pixelHeight;
      let resourceWidth = source.resourceWidth;
      let resourceHeight = source.resourceHeight;
      let isWebGL2 = webGLVersion === 2;
      let sizeChanged = forceAllocation || glTexture.width !== pixelWidth || glTexture.height !== pixelHeight;
      let resourceCoversTexture = resourceWidth >= pixelWidth && resourceHeight >= pixelHeight;
      let resource = source.resource;
      (isWebGL2 ? uploadImageWebGL2 : uploadImageWebGL1)(
        gl,
        target,
        glTexture,
        pixelWidth,
        pixelHeight,
        resourceWidth,
        resourceHeight,
        resource,
        sizeChanged,
        resourceCoversTexture,
      );
      glTexture.width = pixelWidth;
      glTexture.height = pixelHeight;
    },
  };
  __name(uploadImageWebGL2, "uploadImageWebGL2");
  __name(uploadImageWebGL1, "uploadImageWebGL1");
});
