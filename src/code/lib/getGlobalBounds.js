function getGlobalBounds(i, e, t) {
  t.clear();
  let r;
  let a;
  if (i.parent) {
    if (e) {
      r = i.parent.worldTransform;
    } else {
      a = matrixPool.get().identity();
      r = updateTransformBackwards(i, a);
    }
  } else {
    r = Matrix.IDENTITY;
  }
  collectGlobalBounds(i, t, r, e);
  if (a) {
    matrixPool.return(a);
  }
  if (!t.isValid) {
    t.set(0, 0, 0, 0);
  }
  return t;
}
function collectGlobalBounds(i, e, t, r) {
  if (!i.visible || !i.measurable) return;
  let a;
  if (r) {
    a = i.worldTransform;
  } else {
    i.updateLocalTransform();
    a = matrixPool.get();
    a.appendFrom(i.localTransform, t);
  }
  let s = e;
  let o = !!i.effects.length;
  if (o) {
    e = boundsPool.get().clear();
  }
  if (i.boundsArea) e.addRect(i.boundsArea, a);
  else {
    let bounds = i.bounds;
    if (bounds && !bounds.isEmpty()) {
      e.matrix = a;
      e.addBounds(bounds);
    }
    for (let c = 0; c < i.children.length; c++) collectGlobalBounds(i.children[c], e, a, r);
  }
  if (o) {
    for (let d = 0; d < i.effects.length; d++) i.effects[d].addBounds?.(e);
    s.addBounds(e, Matrix.IDENTITY);
    boundsPool.return(e);
  }
  if (!r) {
    matrixPool.return(a);
  }
}
function updateTransformBackwards(i, e) {
  let parent = i.parent;
  if (parent) {
    updateTransformBackwards(parent, e);
    parent.updateLocalTransform();
    e.append(parent.localTransform);
  }
  return e;
}
var initGetGlobalBounds = __esm(() => {
  "use strict";

  initMatrix();
  initMatrixAndBoundsPool();
  __name(getGlobalBounds, "getGlobalBounds");
  __name(collectGlobalBounds, "_getGlobalBounds");
  __name(updateTransformBackwards, "updateTransformBackwards");
});
