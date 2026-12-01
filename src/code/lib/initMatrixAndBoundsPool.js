var matrixPool;
var boundsPool;
var initMatrixAndBoundsPool = __esm(() => {
  "use strict";

  initMatrix();
  initPoolGroup();
  initBounds();
  matrixPool = BigPool.getPool(Matrix);
  boundsPool = BigPool.getPool(Bounds);
});
