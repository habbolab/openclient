var buildRectangle;
var initBuildRectangle = __esm(() => {
  "use strict";

  initExtensions();
  buildRectangle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "rectangle" },
    build(i, e) {
      let t = i;
      let r = t.x;
      let a = t.y;
      let width = t.width;
      let height = t.height;
      return width > 0 && height > 0
        ? ((e[0] = r),
          (e[1] = a),
          (e[2] = r + width),
          (e[3] = a),
          (e[4] = r + width),
          (e[5] = a + height),
          (e[6] = r),
          (e[7] = a + height),
          true)
        : false;
    },
    triangulate(i, e, t, r, a, s) {
      let o = 0;
      r *= t;
      e[r + o] = i[0];
      e[r + o + 1] = i[1];
      o += t;
      e[r + o] = i[2];
      e[r + o + 1] = i[3];
      o += t;
      e[r + o] = i[6];
      e[r + o + 1] = i[7];
      o += t;
      e[r + o] = i[4];
      e[r + o + 1] = i[5];
      o += t;
      let d = r / t;
      a[s++] = d;
      a[s++] = d + 1;
      a[s++] = d + 2;
      a[s++] = d + 1;
      a[s++] = d + 3;
      a[s++] = d + 2;
    },
  };
});
