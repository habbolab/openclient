function getGlobalRenderableBounds(i, e) {
  e.clear();
  let t = e.matrix;
  for (let r = 0; r < i.length; r++) {
    let a = i[r];
    if (a.globalDisplayStatus < 7) continue;
    let s = a.renderGroup ?? a.parentRenderGroup;
    if (s?.isCachedAsTexture) {
      e.matrix = renderableTempMatrix.copyFrom(s.textureOffsetInverseTransform).append(a.worldTransform);
    } else {
      if (s?._parentCacheAsTextureRenderGroup) {
        e.matrix = renderableTempMatrix
          .copyFrom(s._parentCacheAsTextureRenderGroup.inverseWorldTransform)
          .append(a.groupTransform);
      } else {
        e.matrix = a.worldTransform;
      }
    }
    e.addBounds(a.bounds);
  }
  e.matrix = t;
  return e;
}
var renderableTempMatrix;
var initGetGlobalRenderableBounds = __esm(() => {
  "use strict";

  initMatrix();
  renderableTempMatrix = new Matrix();
  __name(getGlobalRenderableBounds, "getGlobalRenderableBounds");
});
