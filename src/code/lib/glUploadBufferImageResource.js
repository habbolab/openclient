var glBufferTexelRangeRects;
var glUploadBufferImageResource;
var initGlUploadBufferImageResource = __esm(() => {
  "use strict";

  initGetTexelRangeRects();
  initGlConst();
  glBufferTexelRangeRects = Array.from({ length: 5 }, () => ({
    x: 0,
    y: 0,
    z: 0,
    width: 0,
    height: 0,
    depthOrArrayLayers: 0,
  }));
  glUploadBufferImageResource = {
    id: "buffer",
    upload(source, glTexture, t, webGLVersion, targetOverride, forceAllocation = false) {
      let target = targetOverride || glTexture.target;
      let resource = source.resource;
      let c = target === GL_TARGETS.TEXTURE_3D || target === GL_TARGETS.TEXTURE_2D_ARRAY;
      let f = source.width * source.height * source.depthOrArrayLayers;
      let l = forceAllocation || glTexture.width !== source.width || glTexture.height !== source.height;
      let hasPartialUpdate = source._updateStart > 0 || source._updateEnd < f;
      if (l && c)
        t.texImage3D(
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
      else if (l)
        t.texImage2D(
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
        let componentsPerPixel = resource.length / f;
        let texelRangeRects = getTexelRangeRects(
          source._updateStart,
          source._updateEnd,
          source.width,
          source.height,
          source.depthOrArrayLayers,
          glBufferTexelRangeRects,
        );
        for (let rectIndex = 0; rectIndex < texelRangeRects; rectIndex++) {
          let rect = glBufferTexelRangeRects[rectIndex];
          let g = ((rect.z * source.height + rect.y) * source.width + rect.x) * componentsPerPixel;
          let w = resource.subarray(g, g + rect.width * rect.height * rect.depthOrArrayLayers * componentsPerPixel);
          if (c) {
            t.texSubImage3D(
              target,
              0,
              rect.x,
              rect.y,
              rect.z,
              rect.width,
              rect.height,
              rect.depthOrArrayLayers,
              glTexture.format,
              glTexture.type,
              w,
            );
          } else {
            t.texSubImage2D(target, 0, rect.x, rect.y, rect.width, rect.height, glTexture.format, glTexture.type, w);
          }
        }
      } else if (c) {
        t.texSubImage3D(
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
      } else {
        t.texSubImage2D(target, 0, 0, 0, source.width, source.height, glTexture.format, glTexture.type, resource);
      }
      glTexture.width = source.width;
      glTexture.height = source.height;
    },
  };
});
