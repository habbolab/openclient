var measureTempMatrix;
var measureMixin;
var initMeasureMixin = __esm(() => {
  "use strict";

  initMatrix();
  initBounds();
  initGetGlobalBounds();
  initGetLocalBounds();
  initCheckChildrenDidChange();
  measureTempMatrix = new Matrix();
  measureMixin = {
    _localBoundsCacheId: -1,
    _localBoundsCacheData: null,
    _setWidth(i, e) {
      let t = Math.sign(this.scale.x) || 1;
      if (e !== 0) {
        this.scale.x = (i / e) * t;
      } else {
        this.scale.x = t;
      }
    },
    _setHeight(i, e) {
      let t = Math.sign(this.scale.y) || 1;
      if (e !== 0) {
        this.scale.y = (i / e) * t;
      } else {
        this.scale.y = t;
      }
    },
    getLocalBounds() {
      if (!this._localBoundsCacheData) {
        this._localBoundsCacheData = { data: [], index: 1, didChange: false, localBounds: new Bounds() };
      }
      let i = this._localBoundsCacheData;
      i.index = 1;
      i.didChange = false;
      if (i.data[0] !== this._didViewChangeTick) {
        i.didChange = true;
        i.data[0] = this._didViewChangeTick;
      }
      checkChildrenDidChange(this, i);
      if (i.didChange) {
        getLocalBounds(this, i.localBounds, measureTempMatrix);
      }
      return i.localBounds;
    },
    getBounds(i, e) {
      return getGlobalBounds(this, i, e || new Bounds());
    },
  };
});
