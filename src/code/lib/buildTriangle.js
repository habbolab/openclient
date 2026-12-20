var buildTriangle;
var initBuildTriangle = __esm(() => {
  "use strict";

  initExtensions();
  buildTriangle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "triangle" },
    build(shape, points) {
      points[0] = shape.x;
      points[1] = shape.y;
      points[2] = shape.x2;
      points[3] = shape.y2;
      points[4] = shape.x3;
      points[5] = shape.y3;
      return true;
    },
    triangulate(points, vertices, verticesStride, verticesOffset, indices, indicesOffset) {
      let offset = 0;
      verticesOffset *= verticesStride;
      vertices[verticesOffset + offset] = points[0];
      vertices[verticesOffset + offset + 1] = points[1];
      offset += verticesStride;
      vertices[verticesOffset + offset] = points[2];
      vertices[verticesOffset + offset + 1] = points[3];
      offset += verticesStride;
      vertices[verticesOffset + offset] = points[4];
      vertices[verticesOffset + offset + 1] = points[5];
      let firstIndex = verticesOffset / verticesStride;
      indices[indicesOffset++] = firstIndex;
      indices[indicesOffset++] = firstIndex + 1;
      indices[indicesOffset++] = firstIndex + 2;
    },
  };
});
