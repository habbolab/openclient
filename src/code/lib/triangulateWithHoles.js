function triangulateWithHoles(points, holeIndices, vertexBuffer, vertexStride, vertexOffset, indexBuffer, indexOffset) {
  let triangles = earcutDefault(points, holeIndices, 2);
  if (!triangles) return;
  for (let i = 0; i < triangles.length; i += 3) {
    indexBuffer[indexOffset++] = triangles[i] + vertexOffset;
    indexBuffer[indexOffset++] = triangles[i + 1] + vertexOffset;
    indexBuffer[indexOffset++] = triangles[i + 2] + vertexOffset;
  }
  let vertexIndex = vertexOffset * vertexStride;
  for (let pointIndex = 0; pointIndex < points.length; pointIndex += 2) {
    vertexBuffer[vertexIndex] = points[pointIndex];
    vertexBuffer[vertexIndex + 1] = points[pointIndex + 1];
    vertexIndex += vertexStride;
  }
}
var initTriangulateWithHoles = __esm(() => {
  "use strict";

  initEarcutDefault();
  __name(triangulateWithHoles, "triangulateWithHoles");
});
