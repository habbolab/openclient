var __u_r;
var buildPolygon;
var initBuildPolygon = __esm(() => {
  "use strict";

  initExtensions();
  initTriangulateWithHoles();
  __u_r = [];
  buildPolygon = {
    extension: { type: ExtensionType.ShapeBuilder, name: "polygon" },
    build(shape, points) {
      for (let i = 0; i < shape.points.length; i++) points[i] = shape.points[i];
      return true;
    },
    triangulate(points, vertices, verticesStride, verticesOffset, indices, indicesOffset) {
      triangulateWithHoles(points, __u_r, vertices, verticesStride, verticesOffset, indices, indicesOffset);
    },
  };
});
