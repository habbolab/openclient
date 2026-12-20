function buildUvs(vertices, verticesStride, verticesOffset, uvs, uvsOffset, uvsStride, size, matrix = null) {
  let c = 0;
  verticesOffset *= verticesStride;
  uvsOffset *= uvsStride;
  let matrixA = matrix.a;
  let matrixB = matrix.b;
  let matrixC = matrix.c;
  let matrixD = matrix.d;
  let matrixTx = matrix.tx;
  let matrixTy = matrix.ty;
  for (; c < size;) {
    let vertexX = vertices[verticesOffset];
    let vertexY = vertices[verticesOffset + 1];
    uvs[uvsOffset] = matrixA * vertexX + matrixC * vertexY + matrixTx;
    uvs[uvsOffset + 1] = matrixB * vertexX + matrixD * vertexY + matrixTy;
    uvsOffset += uvsStride;
    verticesOffset += verticesStride;
    c++;
  }
}
function buildSimpleUvs(uvs, uvsOffset, uvsStride, size) {
  let a = 0;
  for (uvsOffset *= uvsStride; a < size;) {
    uvs[uvsOffset] = 0;
    uvs[uvsOffset + 1] = 0;
    uvsOffset += uvsStride;
    a++;
  }
}
var initBuildUvs = __esm(() => {
  "use strict";

  __name(buildUvs, "buildUvs");
  __name(buildSimpleUvs, "buildSimpleUvs");
});
