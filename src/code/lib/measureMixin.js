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
    _setWidth(width, localWidth) {
      let signX = Math.sign(this.scale.x) || 1;
      if (localWidth !== 0) {
        this.scale.x = (width / localWidth) * signX;
      } else {
        this.scale.x = signX;
      }
    },
    _setHeight(height, localHeight) {
      let signY = Math.sign(this.scale.y) || 1;
      if (localHeight !== 0) {
        this.scale.y = (height / localHeight) * signY;
      } else {
        this.scale.y = signY;
      }
    },
    getLocalBounds() {
      if (!this._localBoundsCacheData) {
        this._localBoundsCacheData = { data: [], index: 1, didChange: false, localBounds: new Bounds() };
      }
      let localBoundsCacheData = this._localBoundsCacheData;
      localBoundsCacheData.index = 1;
      localBoundsCacheData.didChange = false;
      if (localBoundsCacheData.data[0] !== this._didViewChangeTick) {
        localBoundsCacheData.didChange = true;
        localBoundsCacheData.data[0] = this._didViewChangeTick;
      }
      checkChildrenDidChange(this, localBoundsCacheData);
      if (localBoundsCacheData.didChange) {
        getLocalBounds(this, localBoundsCacheData.localBounds, measureTempMatrix);
      }
      return localBoundsCacheData.localBounds;
    },
    getBounds(skipUpdate, bounds) {
      return getGlobalBounds(this, skipUpdate, bounds || new Bounds());
    },
  };
});
