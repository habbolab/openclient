var buildCircle;
var buildEllipse;
var buildRoundedRectangle;
var initBuildCircle = __esm(() => {
  "use strict";

  initExtensions();
  buildCircle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "circle" },
    build(shape, points) {
      let centerX;
      let centerY;
      let innerHalfWidth;
      let innerHalfHeight;
      let radiusX;
      let radiusY;
      if (shape.type === "circle") {
        let circle = shape;
        radiusX = radiusY = circle.radius;
        if (radiusX <= 0) return false;
        centerX = circle.x;
        centerY = circle.y;
        innerHalfWidth = innerHalfHeight = 0;
      } else if (shape.type === "ellipse") {
        let ellipse = shape;
        radiusX = ellipse.halfWidth;
        radiusY = ellipse.halfHeight;
        if (radiusX <= 0 || radiusY <= 0) return false;
        centerX = ellipse.x;
        centerY = ellipse.y;
        innerHalfWidth = innerHalfHeight = 0;
      } else {
        let roundedRect = shape;
        let halfWidth = roundedRect.width / 2;
        let halfHeight = roundedRect.height / 2;
        centerX = roundedRect.x + halfWidth;
        centerY = roundedRect.y + halfHeight;
        radiusX = radiusY = Math.max(0, Math.min(roundedRect.radius, Math.min(halfWidth, halfHeight)));
        innerHalfWidth = halfWidth - radiusX;
        innerHalfHeight = halfHeight - radiusY;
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
        let innerUpperY = centerY - offsetY;
        points[upperLeftIndex++] = leftX;
        points[upperLeftIndex++] = innerUpperY;
        points[--upperRightIndex] = innerUpperY;
        points[--upperRightIndex] = rightX;
      }
      for (let i = 1; i < segments; i++) {
        let angle = (Math.PI / 2) * (i / segments);
        let cornerX = innerHalfWidth + Math.cos(angle) * radiusX;
        let cornerY = innerHalfHeight + Math.sin(angle) * radiusY;
        let loopRightX = centerX + cornerX;
        let loopLeftX = centerX - cornerX;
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
