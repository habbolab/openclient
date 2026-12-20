var glBufferTexelRangeRects;
var glUploadBufferImageResource;
var initGlUploadBufferImageResource = __esm(() => {
  "use strict";

  initRectangle();
  initGetTexelRangeRects();
  initGlConst();
  glBufferTexelRangeRects = [new Rectangle(), new Rectangle(), new Rectangle()];
  glUploadBufferImageResource = {
    id: "buffer",
    upload(source, glTexture, gl, webGLVersion, targetOverride, forceAllocation = false) {
      let target = targetOverride || glTexture.target;
      let resource = source.resource;
      if (target === GL_TARGETS.TEXTURE_3D || target === GL_TARGETS.TEXTURE_2D_ARRAY) {
        if (forceAllocation || glTexture.width !== source.width || glTexture.height !== source.height) {
          gl.texImage3D(
            target,
            0,
            glTexture.internalFormat,
            source.width,
            source.height,
            source.depthOrArrayLayers,
            0,
            glTexture.format,
            glTexture.type,
            resource,
          );
        } else {
          gl.texSubImage3D(
            target,
            0,
            0,
            0,
            0,
            source.width,
            source.height,
            source.depthOrArrayLayers,
            glTexture.format,
            glTexture.type,
            resource,
          );
        }
        glTexture.width = source.width;
        glTexture.height = source.height;
        return;
      }
      let pixelCount = source.width * source.height;
      let needsAllocation = forceAllocation || glTexture.width !== source.width || glTexture.height !== source.height;
      let hasPartialUpdate = source._updateStart > 0 || source._updateEnd < pixelCount;
      if (needsAllocation)
        gl.texImage2D(
          target,
          0,
          glTexture.internalFormat,
          source.width,
          source.height,
          0,
          glTexture.format,
          glTexture.type,
          resource,
        );
      else if (hasPartialUpdate) {
        let componentsPerPixel = resource.length / pixelCount;
        let texelRangeRects = getTexelRangeRects(
          source._updateStart,
          source._updateEnd,
          source.width,
          source.height,
          glBufferTexelRangeRects,
        );
        for (let rectIndex = 0; rectIndex < texelRangeRects; rectIndex++) {
          let rect = glBufferTexelRangeRects[rectIndex];
          let offset = (rect.y * source.width + rect.x) * componentsPerPixel;
          gl.texSubImage2D(
            target,
            0,
            rect.x,
            rect.y,
            rect.width,
            rect.height,
            glTexture.format,
            glTexture.type,
            resource.subarray(offset, offset + rect.width * rect.height * componentsPerPixel),
          );
        }
      } else gl.texSubImage2D(target, 0, 0, 0, source.width, source.height, glTexture.format, glTexture.type, resource);
      glTexture.width = source.width;
      glTexture.height = source.height;
    },
  };
});
