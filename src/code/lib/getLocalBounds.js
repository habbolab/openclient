function getLocalBounds(container, bounds, relativeMatrix) {
  bounds.clear();
  if (!relativeMatrix) {
    relativeMatrix = Matrix.IDENTITY;
  }
  collectLocalBounds(container, bounds, relativeMatrix, container, true);
  if (!bounds.isValid) {
    bounds.set(0, 0, 0, 0);
  }
  return bounds;
}
function collectLocalBounds(i, bounds, parentTransform, rootContainer, isRoot) {
  let relativeTransform;
  if (isRoot) {
    relativeTransform = matrixPool.get();
    relativeTransform = parentTransform.copyTo(relativeTransform);
  } else {
    if (!i.visible || !i.measurable) return;
    i.updateLocalTransform();
    let localTransform = i.localTransform;
    relativeTransform = matrixPool.get();
    relativeTransform.appendFrom(localTransform, parentTransform);
  }
  let parentBounds = bounds;
  let hasEffects = !!i.effects.length;
  if (hasEffects) {
    bounds = boundsPool.get().clear();
  }
  if (i.boundsArea) bounds.addRect(i.boundsArea, relativeTransform);
  else {
    if (i.renderPipeId) {
      bounds.matrix = relativeTransform;
      bounds.addBounds(i.bounds);
    }
    let children = i.children;
    for (let i = 0; i < children.length; i++)
      collectLocalBounds(children[i], bounds, relativeTransform, rootContainer, false);
  }
  if (hasEffects) {
    for (let c = 0; c < i.effects.length; c++) i.effects[c].addLocalBounds?.(bounds, rootContainer);
    parentBounds.addBounds(bounds, Matrix.IDENTITY);
    boundsPool.return(bounds);
  }
  matrixPool.return(relativeTransform);
}
var initGetLocalBounds = __esm(() => {
  "use strict";

  initMatrix();
  initMatrixAndBoundsPool();
  __name(getLocalBounds, "getLocalBounds");
  __name(collectLocalBounds, "_getLocalBounds");
});
