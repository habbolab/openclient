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
      let t = this.renderGroup || this.parentRenderGroup;
      e.applyMatrix(t.worldTransform);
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
          let o = this.bounds;
          r.addFrame(o.minX, o.minY, o.maxX, o.maxY, this.groupTransform);
        }
        let s = this.children;
        for (let o = 0; o < s.length; o++) s[o]._getGlobalBoundsRecursive(i, r, t);
      }
      if (a) {
        let s = false;
        let o = this.renderGroup || this.parentRenderGroup;
        for (let d = 0; d < this.effects.length; d++)
          if (this.effects[d].addBounds) {
            if (!s) {
              s = true;
              r.applyMatrix(o.worldTransform);
            }
            this.effects[d].addBounds(r, true);
          }
        if (s) {
          r.applyMatrix(o.worldTransform.copyTo(tempMatrix).invert());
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
