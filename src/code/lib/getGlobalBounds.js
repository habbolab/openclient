function getGlobalBounds(container, skipUpdateTransform, bounds) {
  bounds.clear();
  let parentTransform;
  let tempMatrix;
  if (container.parent) {
    if (skipUpdateTransform) {
      parentTransform = container.parent.worldTransform;
    } else {
      tempMatrix = matrixPool.get().identity();
      parentTransform = updateTransformBackwards(container, tempMatrix);
    }
  } else {
    parentTransform = Matrix.IDENTITY;
  }
  collectGlobalBounds(container, bounds, parentTransform, skipUpdateTransform);
  if (tempMatrix) {
    matrixPool.return(tempMatrix);
  }
  if (!bounds.isValid) {
    bounds.set(0, 0, 0, 0);
  }
  return bounds;
}
function collectGlobalBounds(container, targetBounds, parentTransform, skipUpdateTransform) {
  if (!container.visible || !container.measurable) return;
  let worldTransform;
  if (skipUpdateTransform) {
    worldTransform = container.worldTransform;
  } else {
    container.updateLocalTransform();
    worldTransform = matrixPool.get();
    worldTransform.appendFrom(container.localTransform, parentTransform);
  }
  let parentBounds = targetBounds;
  let hasEffects = !!container.effects.length;
  if (hasEffects) {
    targetBounds = boundsPool.get().clear();
  }
  if (container.boundsArea) targetBounds.addRect(container.boundsArea, worldTransform);
  else {
    let bounds = container.bounds;
    if (bounds && !bounds.isEmpty()) {
      targetBounds.matrix = worldTransform;
      targetBounds.addBounds(bounds);
    }
    for (let i = 0; i < container.children.length; i++)
      collectGlobalBounds(container.children[i], targetBounds, worldTransform, skipUpdateTransform);
  }
  if (hasEffects) {
    for (let i = 0; i < container.effects.length; i++) container.effects[i].addBounds?.(targetBounds);
    parentBounds.addBounds(targetBounds, Matrix.IDENTITY);
    boundsPool.return(targetBounds);
  }
  if (!skipUpdateTransform) {
    matrixPool.return(worldTransform);
  }
}
function updateTransformBackwards(container, transform) {
  let parent = container.parent;
  if (parent) {
    updateTransformBackwards(parent, transform);
    parent.updateLocalTransform();
    transform.append(parent.localTransform);
  }
  return transform;
}
var initGetGlobalBounds = __esm(() => {
  "use strict";

  initMatrix();
  initMatrixAndBoundsPool();
  __name(getGlobalBounds, "getGlobalBounds");
  __name(collectGlobalBounds, "_getGlobalBounds");
  __name(updateTransformBackwards, "updateTransformBackwards");
});
