function buildUvs(vertices, verticesStride, verticesOffset, uvs, uvsOffset, uvsStride, size, matrix = null) {
  let index = 0;
  verticesOffset *= verticesStride;
  uvsOffset *= uvsStride;
  let matrixA = matrix.a;
  let matrixB = matrix.b;
  let matrixC = matrix.c;
  let matrixD = matrix.d;
  let matrixTx = matrix.tx;
  let matrixTy = matrix.ty;
  for (; index < size;) {
    let vertexX = vertices[verticesOffset];
    let vertexY = vertices[verticesOffset + 1];
    uvs[uvsOffset] = matrixA * vertexX + matrixC * vertexY + matrixTx;
    uvs[uvsOffset + 1] = matrixB * vertexX + matrixD * vertexY + matrixTy;
    uvsOffset += uvsStride;
    verticesOffset += verticesStride;
    index++;
  }
}
function buildSimpleUvs(uvs, uvsOffset, uvsStride, size) {
  let index = 0;
  for (uvsOffset *= uvsStride; index < size;) {
    uvs[uvsOffset] = 0;
    uvs[uvsOffset + 1] = 0;
    uvsOffset += uvsStride;
    index++;
  }
}
var initBuildUvs = __esm(() => {
  "use strict";

  __name(buildUvs, "buildUvs");
  __name(buildSimpleUvs, "buildSimpleUvs");
});
