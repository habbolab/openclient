function calculateProjection(projectionMatrix, offsetX, offsetY, width, height, flipY) {
  let flipSign = flipY ? 1 : -1;
  projectionMatrix.identity();
  projectionMatrix.a = (1 / width) * 2;
  projectionMatrix.d = flipSign * ((1 / height) * 2);
  projectionMatrix.tx = -1 - offsetX * projectionMatrix.a;
  projectionMatrix.ty = -flipSign - offsetY * projectionMatrix.d;
  return projectionMatrix;
}
var initCalculateProjection = __esm(() => {
  "use strict";

  __name(calculateProjection, "calculateProjection");
});
