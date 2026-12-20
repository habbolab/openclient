function addMaskLocalBounds(mask, bounds, localRoot) {
  let tempBounds = boundsPool.get();
  mask.measurable = true;
  let matrix = matrixPool.get().identity();
  let matrixRelativeToParent = getMatrixRelativeToParent(mask, localRoot, matrix);
  getLocalBounds(mask, tempBounds, matrixRelativeToParent);
  mask.measurable = false;
  bounds.addBoundsMask(tempBounds);
  matrixPool.return(matrix);
  boundsPool.return(tempBounds);
}
function getMatrixRelativeToParent(container, root, matrix) {
  return container
    ? (container !== root &&
        (getMatrixRelativeToParent(container.parent, root, matrix),
        container.updateLocalTransform(),
        matrix.append(container.localTransform)),
      matrix)
    : (warn("Mask bounds, renderable is not inside the root container"), matrix);
}
var initAddMaskLocalBounds = __esm(() => {
  "use strict";

  initGetLocalBounds();
  initMatrixAndBoundsPool();
  initWarn();
  __name(addMaskLocalBounds, "addMaskLocalBounds");
  __name(getMatrixRelativeToParent, "getMatrixRelativeToParent");
});
