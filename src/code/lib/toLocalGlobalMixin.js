var toLocalGlobalMixin;
var initToLocalGlobalMixin = __esm(() => {
  "use strict";

  initPoint();
  initMatrixAndBoundsPool();
  toLocalGlobalMixin = {
    getGlobalPosition(point = new Point(), skipUpdate = false) {
      if (this.parent) {
        this.parent.toGlobal(this._position, point, skipUpdate);
      } else {
        point.x = this._position.x;
        point.y = this._position.y;
      }
      return point;
    },
    toGlobal(position, point, skipUpdate = false) {
      let globalTransform = this.getGlobalTransform(matrixPool.get(), skipUpdate);
      point = globalTransform.apply(position, point);
      matrixPool.return(globalTransform);
      return point;
    },
    toLocal(position, from, point, skipUpdate) {
      if (from) {
        position = from.toGlobal(position, point, skipUpdate);
      }
      let globalTransform = this.getGlobalTransform(matrixPool.get(), skipUpdate);
      point = globalTransform.applyInverse(position, point);
      matrixPool.return(globalTransform);
      return point;
    },
  };
});
