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
  constructor(e, t, r = null) {
    this._bitmapData = e;
    this._name = t;
    this._releaseCallback = r;
    if (e != null) {
      e.addReference();
      if (this._releaseCallback != null) {
        e.addReleaseListener(this.onBitmapDataReleased);
      }
      this._memUsage = e.width * e.height * 4;
    }
  }
  get bitmapData() {
    return this._bitmapData;
  }
  set bitmapData(e) {
    if (this._bitmapData !== e) {
      if (this._bitmapData != null) {
        this._bitmapData.removeReleaseListener(this.onBitmapDataReleased);
        this._bitmapData.dispose();
      }
      this._bitmapData = e;
      if (e != null) {
        e.addReference();
        if (this._releaseCallback != null) {
          e.addReleaseListener(this.onBitmapDataReleased);
        }
        this._memUsage = e.width * e.height * 4;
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
