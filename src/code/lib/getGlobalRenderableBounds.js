function getGlobalRenderableBounds(renderables, bounds) {
  bounds.clear();
  let matrix = bounds.matrix;
  for (let i = 0; i < renderables.length; i++) {
    let renderable = renderables[i];
    if (renderable.globalDisplayStatus < 7) continue;
    let renderGroup = renderable.renderGroup ?? renderable.parentRenderGroup;
    if (renderGroup?.isCachedAsTexture) {
      bounds.matrix = renderableTempMatrix
        .copyFrom(renderGroup.textureOffsetInverseTransform)
        .append(renderable.worldTransform);
    } else {
      if (renderGroup?._parentCacheAsTextureRenderGroup) {
        bounds.matrix = renderableTempMatrix
          .copyFrom(renderGroup._parentCacheAsTextureRenderGroup.inverseWorldTransform)
          .append(renderable.groupTransform);
      } else {
        bounds.matrix = renderable.worldTransform;
      }
    }
    bounds.addBounds(renderable.bounds);
  }
  bounds.matrix = matrix;
  return bounds;
}
var renderableTempMatrix;
var initGetGlobalRenderableBounds = __esm(() => {
  "use strict";

  initMatrix();
  renderableTempMatrix = new Matrix();
  __name(getGlobalRenderableBounds, "getGlobalRenderableBounds");
});
