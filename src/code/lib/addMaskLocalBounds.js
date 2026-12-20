function addMaskLocalBounds(i, e, t) {
  let r = boundsPool.get();
  i.measurable = true;
  let a = matrixPool.get().identity();
  let matrixRelativeToParent = getMatrixRelativeToParent(i, t, a);
  getLocalBounds(i, r, matrixRelativeToParent);
  i.measurable = false;
  e.addBoundsMask(r);
  matrixPool.return(a);
  boundsPool.return(r);
}
function getMatrixRelativeToParent(i, e, t) {
  return i
    ? (i !== e && (getMatrixRelativeToParent(i.parent, e, t), i.updateLocalTransform(), t.append(i.localTransform)), t)
    : (warn("Mask bounds, renderable is not inside the root container"), t);
}
var initAddMaskLocalBounds = __esm(() => {
  "use strict";

  initGetLocalBounds();
  initMatrixAndBoundsPool();
  initWarn();
  __name(addMaskLocalBounds, "addMaskLocalBounds");
  __name(getMatrixRelativeToParent, "getMatrixRelativeToParent");
});
