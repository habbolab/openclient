var buildCircle;
var buildEllipse;
var buildRoundedRectangle;
var initBuildCircle = __esm(() => {
  "use strict";

  initExtensions();
  buildCircle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "circle" },
    build(i, points) {
      let centerX;
      let centerY;
      let innerHalfWidth;
      let innerHalfHeight;
      let radiusX;
      let radiusY;
      if (i.type === "circle") {
        let W = i;
        radiusX = radiusY = W.radius;
        if (radiusX <= 0) return false;
        centerX = W.x;
        centerY = W.y;
        innerHalfWidth = innerHalfHeight = 0;
      } else if (i.type === "ellipse") {
        let W = i;
        radiusX = W.halfWidth;
        radiusY = W.halfHeight;
        if (radiusX <= 0 || radiusY <= 0) return false;
        centerX = W.x;
        centerY = W.y;
        innerHalfWidth = innerHalfHeight = 0;
      } else {
        let W = i;
        let T = W.width / 2;
        let k = W.height / 2;
        centerX = W.x + T;
        centerY = W.y + k;
        radiusX = radiusY = Math.max(0, Math.min(W.radius, Math.min(T, k)));
        innerHalfWidth = T - radiusX;
        innerHalfHeight = k - radiusY;
      }
      if (innerHalfWidth < 0 || innerHalfHeight < 0) return false;
      let segments = Math.ceil(2.3 * Math.sqrt(radiusX + radiusY));
      let vertexCount = segments * 8 + (innerHalfWidth ? 4 : 0) + (innerHalfHeight ? 4 : 0);
      if (vertexCount === 0) return false;
      if (segments === 0) {
        points[0] = points[6] = centerX + innerHalfWidth;
        points[1] = points[3] = centerY + innerHalfHeight;
        points[2] = points[4] = centerX - innerHalfWidth;
        points[5] = points[7] = centerY - innerHalfHeight;
        return true;
      }
      let lowerRightIndex = 0;
      let lowerLeftIndex = segments * 4 + (innerHalfWidth ? 2 : 0) + 2;
      let upperLeftIndex = lowerLeftIndex;
      let upperRightIndex = vertexCount;
      let offsetX = innerHalfWidth + radiusX;
      let offsetY = innerHalfHeight;
      let rightX = centerX + offsetX;
      let leftX = centerX - offsetX;
      let lowerY = centerY + offsetY;
      points[lowerRightIndex++] = rightX;
      points[lowerRightIndex++] = lowerY;
      points[--lowerLeftIndex] = lowerY;
      points[--lowerLeftIndex] = leftX;
      if (innerHalfHeight) {
        let W = centerY - offsetY;
        points[upperLeftIndex++] = leftX;
        points[upperLeftIndex++] = W;
        points[--upperRightIndex] = W;
        points[--upperRightIndex] = rightX;
      }
      for (let i = 1; i < segments; i++) {
        let T = (Math.PI / 2) * (i / segments);
        let k = innerHalfWidth + Math.cos(T) * radiusX;
        let cornerY = innerHalfHeight + Math.sin(T) * radiusY;
        let loopRightX = centerX + k;
        let loopLeftX = centerX - k;
        let loopLowerY = centerY + cornerY;
        let loopUpperY = centerY - cornerY;
        points[lowerRightIndex++] = loopRightX;
        points[lowerRightIndex++] = loopLowerY;
        points[--lowerLeftIndex] = loopLowerY;
        points[--lowerLeftIndex] = loopLeftX;
        points[upperLeftIndex++] = loopLeftX;
        points[upperLeftIndex++] = loopUpperY;
        points[--upperRightIndex] = loopUpperY;
        points[--upperRightIndex] = loopRightX;
      }
      offsetX = innerHalfWidth;
      offsetY = innerHalfHeight + radiusY;
      rightX = centerX + offsetX;
      leftX = centerX - offsetX;
      lowerY = centerY + offsetY;
      let upperY = centerY - offsetY;
      points[lowerRightIndex++] = rightX;
      points[lowerRightIndex++] = lowerY;
      points[--upperRightIndex] = upperY;
      points[--upperRightIndex] = rightX;
      if (innerHalfWidth) {
        points[lowerRightIndex++] = leftX;
        points[lowerRightIndex++] = lowerY;
        points[--upperRightIndex] = upperY;
        points[--upperRightIndex] = leftX;
      }
      return true;
    },
    triangulate(points, vertices, vertexStride, verticesOffset, indices, indicesOffset) {
      if (points.length === 0) return;
      let centerX = 0;
      let centerY = 0;
      for (let i = 0; i < points.length; i += 2) {
        centerX += points[i];
        centerY += points[i + 1];
      }
      centerX /= points.length / 2;
      centerY /= points.length / 2;
      let vertexIndex = verticesOffset;
      vertices[vertexIndex * vertexStride] = centerX;
      vertices[vertexIndex * vertexStride + 1] = centerY;
      let centerIndex = vertexIndex++;
      for (let i = 0; i < points.length; i += 2) {
        vertices[vertexIndex * vertexStride] = points[i];
        vertices[vertexIndex * vertexStride + 1] = points[i + 1];
        if (i > 0) {
          indices[indicesOffset++] = vertexIndex;
          indices[indicesOffset++] = centerIndex;
          indices[indicesOffset++] = vertexIndex - 1;
        }
        vertexIndex++;
      }
      indices[indicesOffset++] = centerIndex + 1;
      indices[indicesOffset++] = centerIndex;
      indices[indicesOffset++] = vertexIndex - 1;
    },
  };
  buildEllipse = { ...buildCircle, extension: { ...buildCircle.extension, name: "ellipse" } };
  buildRoundedRectangle = { ...buildCircle, extension: { ...buildCircle.extension, name: "roundedRectangle" } };
});
