function getGlobalRenderableBounds(i, e) {
  e.clear();
  let matrix = e.matrix;
  for (let r = 0; r < i.length; r++) {
    let a = i[r];
    if (a.globalDisplayStatus < 7) continue;
    let renderGroup = a.renderGroup ?? a.parentRenderGroup;
    if (renderGroup?.isCachedAsTexture) {
      e.matrix = renderableTempMatrix.copyFrom(renderGroup.textureOffsetInverseTransform).append(a.worldTransform);
    } else {
      if (renderGroup?._parentCacheAsTextureRenderGroup) {
        e.matrix = renderableTempMatrix
          .copyFrom(renderGroup._parentCacheAsTextureRenderGroup.inverseWorldTransform)
          .append(a.groupTransform);
      } else {
        e.matrix = a.worldTransform;
      }
    }
    e.addBounds(a.bounds);
  }
  e.matrix = matrix;
  return e;
}
var renderableTempMatrix;
var initGetGlobalRenderableBounds = __esm(() => {
  "use strict";

  initMatrix();
  renderableTempMatrix = new Matrix();
  __name(getGlobalRenderableBounds, "getGlobalRenderableBounds");
});
