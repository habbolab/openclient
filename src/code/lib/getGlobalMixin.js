function bgr2rgb(i) {
  return ((i & 255) << 16) + (i & 65280) + ((i >> 16) & 255);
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
    getGlobalAlpha(i) {
      if (i)
        return this.renderGroup
          ? this.renderGroup.worldAlpha
          : this.parentRenderGroup
            ? this.parentRenderGroup.worldAlpha * this.alpha
            : this.alpha;
      let e = this.alpha;
      let t = this.parent;
      for (; t;) {
        e *= t.alpha;
        t = t.parent;
      }
      return e;
    },
    getGlobalTransform(i = new Matrix(), e) {
      if (e) return i.copyFrom(this.worldTransform);
      this.updateLocalTransform();
      let t = updateTransformBackwards(this, matrixPool.get().identity());
      i.appendFrom(this.localTransform, t);
      matrixPool.return(t);
      return i;
    },
    getGlobalTint(i) {
      if (i)
        return this.renderGroup
          ? bgr2rgb(this.renderGroup.worldColor)
          : this.parentRenderGroup
            ? bgr2rgb(multiplyColors(this.localColor, this.parentRenderGroup.worldColor))
            : this.tint;
      let e = this.localColor;
      let t = this.parent;
      for (; t;) {
        e = multiplyColors(e, t.localColor);
        t = t.parent;
      }
      return bgr2rgb(e);
    },
  };
});
