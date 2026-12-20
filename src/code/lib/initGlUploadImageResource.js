function uploadImageWebGL2(i, e, t, r, a, s, o, d, c, f) {
  if (!f) {
    if (c) {
      i.texImage2D(e, 0, t.internalFormat, r, a, 0, t.format, t.type, null);
    }
    i.texSubImage2D(e, 0, 0, 0, s, o, t.format, t.type, d);
    return;
  }
  if (!c) {
    i.texSubImage2D(e, 0, 0, 0, t.format, t.type, d);
    return;
  }
  i.texImage2D(e, 0, t.internalFormat, r, a, 0, t.format, t.type, d);
}
function uploadImageWebGL1(i, e, t, r, a, s, o, d, c, f) {
  if (!f) {
    if (c) {
      i.texImage2D(e, 0, t.internalFormat, r, a, 0, t.format, t.type, null);
    }
    i.texSubImage2D(e, 0, 0, 0, t.format, t.type, d);
    return;
  }
  if (!c) {
    i.texSubImage2D(e, 0, 0, 0, t.format, t.type, d);
    return;
  }
  i.texImage2D(e, 0, t.internalFormat, t.format, t.type, d);
}
var ___ne;
var initGlUploadImageResource = __esm(() => {
  "use strict";

  ___ne = {
    id: "image",
    upload(i, e, t, r, a, s = false) {
      let o = a || e.target;
      let pixelWidth = i.pixelWidth;
      let pixelHeight = i.pixelHeight;
      let resourceWidth = i.resourceWidth;
      let resourceHeight = i.resourceHeight;
      let b = r === 2;
      let _ = s || e.width !== pixelWidth || e.height !== pixelHeight;
      let u = resourceWidth >= pixelWidth && resourceHeight >= pixelHeight;
      let resource = i.resource;
      (b ? uploadImageWebGL2 : uploadImageWebGL1)(
        t,
        o,
        e,
        pixelWidth,
        pixelHeight,
        resourceWidth,
        resourceHeight,
        resource,
        _,
        u,
      );
      e.width = pixelWidth;
      e.height = pixelHeight;
    },
  };
  __name(uploadImageWebGL2, "uploadImageWebGL2");
  __name(uploadImageWebGL1, "uploadImageWebGL1");
});
