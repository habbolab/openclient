var BitmapDataCacheItem = class {
  static {
    __name(this, "BitmapDataCacheItem");
  }
  _bitmapData;
  _name;
  _memUsage = 0;
  _releaseCallback;
  onBitmapDataReleased = __name(() => {
    this._releaseCallback?.();
  }, "onBitmapDataReleased");
  constructor(bitmapData, name, releaseCallback = null) {
    this._bitmapData = bitmapData;
    this._name = name;
    this._releaseCallback = releaseCallback;
    if (bitmapData != null) {
      bitmapData.addReference();
      if (this._releaseCallback != null) {
        bitmapData.addReleaseListener(this.onBitmapDataReleased);
      }
      this._memUsage = bitmapData.width * bitmapData.height * 4;
    }
  }
  get bitmapData() {
    return this._bitmapData;
  }
  set bitmapData(bitmapData) {
    if (this._bitmapData !== bitmapData) {
      if (this._bitmapData != null) {
        this._bitmapData.removeReleaseListener(this.onBitmapDataReleased);
        this._bitmapData.dispose();
      }
      this._bitmapData = bitmapData;
      if (bitmapData != null) {
        bitmapData.addReference();
        if (this._releaseCallback != null) {
          bitmapData.addReleaseListener(this.onBitmapDataReleased);
        }
        this._memUsage = bitmapData.width * bitmapData.height * 4;
      } else {
        this._memUsage = 0;
      }
    }
  }
  get memUsage() {
    return this._memUsage;
  }
  get useCount() {
    return this._bitmapData?.referenceCount ?? 0;
  }
  get name() {
    return this._name;
  }
  detachReleaseListener() {
    this._bitmapData?.removeReleaseListener(this.onBitmapDataReleased);
    this._releaseCallback = null;
  }
  dispose() {
    this.detachReleaseListener();
    if (this._bitmapData != null) {
      this._bitmapData.dispose();
      this._bitmapData = null;
    }
    this._memUsage = 0;
  }
};
