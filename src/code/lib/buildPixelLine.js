function buildPixelLine(points, closePath, vertices, indices) {
  let epsilon = 1e-4;
  if (points.length === 0) return;
  let firstX = points[0];
  let firstY = points[1];
  let lastX = points[points.length - 2];
  let lastY = points[points.length - 1];
  let closed = closePath || (Math.abs(firstX - lastX) < epsilon && Math.abs(firstY - lastY) < epsilon);
  let vertexList = vertices;
  let pointCount = points.length / 2;
  let baseIndex = vertexList.length / 2;
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex++) {
    vertexList.push(points[pointIndex * 2]);
    vertexList.push(points[pointIndex * 2 + 1]);
  }
  for (let i = 0; i < pointCount - 1; i++) indices.push(baseIndex + i, baseIndex + i + 1);
  if (closed) {
    indices.push(baseIndex + pointCount - 1, baseIndex);
  }
}
var initBuildPixelLine = __esm(() => {
  "use strict";

  __name(buildPixelLine, "buildPixelLine");
});
