function buildPixelLine(i, closePath, vertices, indices) {
  let epsilon = 1e-4;
  if (i.length === 0) return;
  let firstX = i[0];
  let firstY = i[1];
  let lastX = i[i.length - 2];
  let lastY = i[i.length - 1];
  let closed = closePath || (Math.abs(firstX - lastX) < epsilon && Math.abs(firstY - lastY) < epsilon);
  let vertexList = vertices;
  let pointCount = i.length / 2;
  let baseIndex = vertexList.length / 2;
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex++) {
    vertexList.push(i[pointIndex * 2]);
    vertexList.push(i[pointIndex * 2 + 1]);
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
