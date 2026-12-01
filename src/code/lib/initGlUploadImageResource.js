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
      let d = i.pixelWidth;
      let c = i.pixelHeight;
      let f = i.resourceWidth;
      let l = i.resourceHeight;
      let b = r === 2;
      let _ = s || e.width !== d || e.height !== c;
      let u = f >= d && l >= c;
      let p = i.resource;
      (b ? uploadImageWebGL2 : uploadImageWebGL1)(t, o, e, d, c, f, l, p, _, u);
      e.width = d;
      e.height = c;
    },
  };
  __name(uploadImageWebGL2, "uploadImageWebGL2");
  __name(uploadImageWebGL1, "uploadImageWebGL1");
});
