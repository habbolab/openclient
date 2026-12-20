var tempMatrix;
var getFastGlobalBoundsMixin;
var initGetFastGlobalBoundsMixin = __esm(() => {
  "use strict";

  initMatrix();
  initBounds();
  initMatrixAndBoundsPool();
  tempMatrix = new Matrix();
  getFastGlobalBoundsMixin = {
    getFastGlobalBounds(i, e) {
      if (!e) {
        e = new Bounds();
      }
      e.clear();
      this._getGlobalBoundsRecursive(!!i, e, this.parentRenderLayer);
      if (!e.isValid) {
        e.set(0, 0, 0, 0);
      }
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      e.applyMatrix(renderGroup.worldTransform);
      return e;
    },
    _getGlobalBoundsRecursive(i, e, t) {
      let r = e;
      if (
        (i && this.parentRenderLayer && this.parentRenderLayer !== t) ||
        this.localDisplayStatus !== 7 ||
        !this.measurable
      )
        return;
      let a = !!this.effects.length;
      if (this.renderGroup || a) {
        r = boundsPool.get().clear();
      }
      if (this.boundsArea) e.addRect(this.boundsArea, this.worldTransform);
      else {
        if (this.renderPipeId) {
          let bounds = this.bounds;
          r.addFrame(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY, this.groupTransform);
        }
        let children = this.children;
        for (let o = 0; o < children.length; o++) children[o]._getGlobalBoundsRecursive(i, r, t);
      }
      if (a) {
        let s = false;
        let renderGroup = this.renderGroup || this.parentRenderGroup;
        for (let i = 0; i < this.effects.length; i++)
          if (this.effects[i].addBounds) {
            if (!s) {
              s = true;
              r.applyMatrix(renderGroup.worldTransform);
            }
            this.effects[i].addBounds(r, true);
          }
        if (s) {
          r.applyMatrix(renderGroup.worldTransform.copyTo(tempMatrix).invert());
        }
        e.addBounds(r);
        boundsPool.return(r);
      } else if (this.renderGroup) {
        e.addBounds(r, this.relativeGroupTransform);
        boundsPool.return(r);
      }
    },
  };
});
