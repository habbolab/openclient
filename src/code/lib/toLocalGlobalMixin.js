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
      let globalTransform = this.getGlobalTransform(matrixPool.get(), t);
      e = globalTransform.apply(i, e);
      matrixPool.return(globalTransform);
      return e;
    },
    toLocal(i, e, t, r) {
      if (e) {
        i = e.toGlobal(i, t, r);
      }
      let globalTransform = this.getGlobalTransform(matrixPool.get(), r);
      t = globalTransform.applyInverse(i, t);
      matrixPool.return(globalTransform);
      return t;
    },
  };
});
