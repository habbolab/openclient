var buildRectangle;
var initBuildRectangle = __esm(() => {
  "use strict";

  initExtensions();
  buildRectangle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "rectangle" },
    build(shape, points) {
      let rectangle = shape;
      let rectX = rectangle.x;
      let rectY = rectangle.y;
      let width = rectangle.width;
      let height = rectangle.height;
      return width > 0 && height > 0
        ? ((points[0] = rectX),
          (points[1] = rectY),
          (points[2] = rectX + width),
          (points[3] = rectY),
          (points[4] = rectX + width),
          (points[5] = rectY + height),
          (points[6] = rectX),
          (points[7] = rectY + height),
          true)
        : false;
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
      vertices[verticesOffset + offset] = points[6];
      vertices[verticesOffset + offset + 1] = points[7];
      offset += verticesStride;
      vertices[verticesOffset + offset] = points[4];
      vertices[verticesOffset + offset + 1] = points[5];
      offset += verticesStride;
      let firstIndex = verticesOffset / verticesStride;
      indices[indicesOffset++] = firstIndex;
      indices[indicesOffset++] = firstIndex + 1;
      indices[indicesOffset++] = firstIndex + 2;
      indices[indicesOffset++] = firstIndex + 1;
      indices[indicesOffset++] = firstIndex + 3;
      indices[indicesOffset++] = firstIndex + 2;
    },
  };
});
