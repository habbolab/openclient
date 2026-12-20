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
    upload(i, e, t, r, a, s = false) {
      let o = a || e.target;
      let resource = i.resource;
      if (o === GL_TARGETS.TEXTURE_3D || o === GL_TARGETS.TEXTURE_2D_ARRAY) {
        if (s || e.width !== i.width || e.height !== i.height) {
          t.texImage3D(o, 0, e.internalFormat, i.width, i.height, i.depthOrArrayLayers, 0, e.format, e.type, resource);
        } else {
          t.texSubImage3D(o, 0, 0, 0, 0, i.width, i.height, i.depthOrArrayLayers, e.format, e.type, resource);
        }
        e.width = i.width;
        e.height = i.height;
        return;
      }
      let c = i.width * i.height;
      let f = s || e.width !== i.width || e.height !== i.height;
      let l = i._updateStart > 0 || i._updateEnd < c;
      if (f) t.texImage2D(o, 0, e.internalFormat, i.width, i.height, 0, e.format, e.type, resource);
      else if (l) {
        let b = resource.length / c;
        let texelRangeRects = getTexelRangeRects(
          i._updateStart,
          i._updateEnd,
          i.width,
          i.height,
          glBufferTexelRangeRects,
        );
        for (let u = 0; u < texelRangeRects; u++) {
          let p = glBufferTexelRangeRects[u];
          let m = (p.y * i.width + p.x) * b;
          t.texSubImage2D(
            o,
            0,
            p.x,
            p.y,
            p.width,
            p.height,
            e.format,
            e.type,
            resource.subarray(m, m + p.width * p.height * b),
          );
        }
      } else t.texSubImage2D(o, 0, 0, 0, i.width, i.height, e.format, e.type, resource);
      e.width = i.width;
      e.height = i.height;
    },
  };
});
