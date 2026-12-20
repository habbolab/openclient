function getLocalBounds(i, e, t) {
  e.clear();
  if (!t) {
    t = Matrix.IDENTITY;
  }
  collectLocalBounds(i, e, t, i, true);
  if (!e.isValid) {
    e.set(0, 0, 0, 0);
  }
  return e;
}
function collectLocalBounds(i, e, t, r, a) {
  let s;
  if (a) {
    s = matrixPool.get();
    s = t.copyTo(s);
  } else {
    if (!i.visible || !i.measurable) return;
    i.updateLocalTransform();
    let localTransform = i.localTransform;
    s = matrixPool.get();
    s.appendFrom(localTransform, t);
  }
  let o = e;
  let d = !!i.effects.length;
  if (d) {
    e = boundsPool.get().clear();
  }
  if (i.boundsArea) e.addRect(i.boundsArea, s);
  else {
    if (i.renderPipeId) {
      e.matrix = s;
      e.addBounds(i.bounds);
    }
    let children = i.children;
    for (let i = 0; i < children.length; i++) collectLocalBounds(children[i], e, s, r, false);
  }
  if (d) {
    for (let c = 0; c < i.effects.length; c++) i.effects[c].addLocalBounds?.(e, r);
    o.addBounds(e, Matrix.IDENTITY);
    boundsPool.return(e);
  }
  matrixPool.return(s);
}
var initGetLocalBounds = __esm(() => {
  "use strict";

  initMatrix();
  initMatrixAndBoundsPool();
  __name(getLocalBounds, "getLocalBounds");
  __name(collectLocalBounds, "_getLocalBounds");
});
