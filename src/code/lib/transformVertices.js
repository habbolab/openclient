function transformVertices(vertices, matrix, offset, stride, size) {
  let matrixA = matrix.a;
  let matrixB = matrix.b;
  let matrixC = matrix.c;
  let matrixD = matrix.d;
  let matrixTx = matrix.tx;
  let matrixTy = matrix.ty;
  if (!offset) {
    offset = 0;
  }
  if (!stride) {
    stride = 2;
  }
  if (!size) {
    size = vertices.length / stride - offset;
  }
  let index = offset * stride;
  for (let i = 0; i < size; i++) {
    let x = vertices[index];
    let y = vertices[index + 1];
    vertices[index] = matrixA * x + matrixC * y + matrixTx;
    vertices[index + 1] = matrixB * x + matrixD * y + matrixTy;
    index += stride;
  }
}
var initTransformVertices = __esm(() => {
  "use strict";

  __name(transformVertices, "transformVertices");
});
