var buildTriangle;
var initBuildTriangle = __esm(() => {
  "use strict";

  initExtensions();
  buildTriangle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "triangle" },
    build(i, e) {
      e[0] = i.x;
      e[1] = i.y;
      e[2] = i.x2;
      e[3] = i.y2;
      e[4] = i.x3;
      e[5] = i.y3;
      return true;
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
      e[r + o] = i[4];
      e[r + o + 1] = i[5];
      let d = r / t;
      a[s++] = d;
      a[s++] = d + 1;
      a[s++] = d + 2;
    },
  };
});
