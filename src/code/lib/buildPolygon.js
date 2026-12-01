var __u_r;
var buildPolygon;
var initBuildPolygon = __esm(() => {
  "use strict";

  initExtensions();
  initTriangulateWithHoles();
  __u_r = [];
  buildPolygon = {
    extension: { type: ExtensionType.ShapeBuilder, name: "polygon" },
    build(i, e) {
      for (let t = 0; t < i.points.length; t++) e[t] = i.points[t];
      return true;
    },
    triangulate(i, e, t, r, a, s) {
      triangulateWithHoles(i, __u_r, e, t, r, a, s);
    },
  };
});
