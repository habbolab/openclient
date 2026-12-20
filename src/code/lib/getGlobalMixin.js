function bgr2rgb(color) {
  return ((color & 255) << 16) + (color & 65280) + ((color >> 16) & 255);
}
var getGlobalMixin;
var initGetGlobalMixin = __esm(() => {
  "use strict";

  initMatrix();
  initGetGlobalBounds();
  initMatrixAndBoundsPool();
  initMultiplyColors();
  __name(bgr2rgb, "bgr2rgb");
  getGlobalMixin = {
    getGlobalAlpha(skipUpdate) {
      if (skipUpdate)
        return this.renderGroup
          ? this.renderGroup.worldAlpha
          : this.parentRenderGroup
            ? this.parentRenderGroup.worldAlpha * this.alpha
            : this.alpha;
      let alpha = this.alpha;
      let parent = this.parent;
      for (; parent;) {
        alpha *= parent.alpha;
        parent = parent.parent;
      }
      return alpha;
    },
    getGlobalTransform(matrix = new Matrix(), skipUpdate) {
      if (skipUpdate) return matrix.copyFrom(this.worldTransform);
      this.updateLocalTransform();
      let parentTransform = updateTransformBackwards(this, matrixPool.get().identity());
      matrix.appendFrom(this.localTransform, parentTransform);
      matrixPool.return(parentTransform);
      return matrix;
    },
    getGlobalTint(skipUpdate) {
      if (skipUpdate)
        return this.renderGroup
          ? bgr2rgb(this.renderGroup.worldColor)
          : this.parentRenderGroup
            ? bgr2rgb(multiplyColors(this.localColor, this.parentRenderGroup.worldColor))
            : this.tint;
      let color = this.localColor;
      let parent = this.parent;
      for (; parent;) {
        color = multiplyColors(color, parent.localColor);
        parent = parent.parent;
      }
      return bgr2rgb(color);
    },
  };
});
