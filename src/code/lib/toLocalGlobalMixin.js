var toLocalGlobalMixin;
var initToLocalGlobalMixin = __esm(() => {
  "use strict";

  initPoint();
  initMatrixAndBoundsPool();
  toLocalGlobalMixin = {
    getGlobalPosition(i = new Point(), e = false) {
      if (this.parent) {
        this.parent.toGlobal(this._position, i, e);
      } else {
        i.x = this._position.x;
        i.y = this._position.y;
      }
      return i;
    },
    toGlobal(i, e, t = false) {
      let r = this.getGlobalTransform(matrixPool.get(), t);
      e = r.apply(i, e);
      matrixPool.return(r);
      return e;
    },
    toLocal(i, e, t, r) {
      if (e) {
        i = e.toGlobal(i, t, r);
      }
      let a = this.getGlobalTransform(matrixPool.get(), r);
      t = a.applyInverse(i, t);
      matrixPool.return(a);
      return t;
    },
  };
});
