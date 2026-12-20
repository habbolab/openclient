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
function collectLocalBounds(container, bounds, parentTransform, rootContainer, isRoot) {
  let relativeTransform;
  if (isRoot) {
    relativeTransform = matrixPool.get();
    relativeTransform = parentTransform.copyTo(relativeTransform);
  } else {
    if (!container.visible || !container.measurable) return;
    container.updateLocalTransform();
    let localTransform = container.localTransform;
    relativeTransform = matrixPool.get();
    relativeTransform.appendFrom(localTransform, parentTransform);
  }
  let parentBounds = bounds;
  let hasEffects = !!container.effects.length;
  if (hasEffects) {
    bounds = boundsPool.get().clear();
  }
  if (container.boundsArea) bounds.addRect(container.boundsArea, relativeTransform);
  else {
    if (container.renderPipeId) {
      bounds.matrix = relativeTransform;
      bounds.addBounds(container.bounds);
    }
    let children = container.children;
    for (let i = 0; i < children.length; i++)
      collectLocalBounds(children[i], bounds, relativeTransform, rootContainer, false);
  }
  if (hasEffects) {
    for (let effectIndex = 0; effectIndex < container.effects.length; effectIndex++)
      container.effects[effectIndex].addLocalBounds?.(bounds, rootContainer);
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
