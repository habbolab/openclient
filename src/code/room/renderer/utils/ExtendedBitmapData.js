var extendedBitmapDataMarker = Symbol.for("habbo.room.ExtendedBitmapData");
var ExtendedBitmapData = class ExtendedBitmapData extends BitmapData {
  static {
    __name(this, "ExtendedBitmapData");
  }
  static ZERO_POINT = new FlashPoint(0, 0);
  _referenceCount = 0;
  _disposed = false;
  _releaseListeners = null;
  constructor(e, t, r = true, a = 4294967295, s = true) {
    super(e, t, r, a, s);
    Object.defineProperty(this, extendedBitmapDataMarker, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
  }
  static [Symbol.hasInstance](e) {
    return typeof e == "object" && e !== null && e[extendedBitmapDataMarker] === true;
  }
  get referenceCount() {
    return this._referenceCount;
  }
  get disposed() {
    return this._disposed;
  }
  addReference() {
    this._referenceCount++;
  }
  addReleaseListener(e) {
    (this._releaseListeners ??= new Set()).add(e);
  }
  removeReleaseListener(e) {
    this._releaseListeners?.delete(e);
    if (this._releaseListeners?.size === 0) {
      this._releaseListeners = null;
    }
  }
  dispose() {
    if (
      !this._disposed &&
      (this._referenceCount--,
      this._referenceCount <= 0 && (super.dispose(), (this._disposed = true)),
      this._referenceCount <= 1 && this._releaseListeners != null)
    ) {
      for (let e of this._releaseListeners) e();
      if (this._disposed) {
        this._releaseListeners = null;
      }
    }
  }
  clone() {
    let e;
    try {
      e = new ExtendedBitmapData(this.width, this.height, true, 16777215);
      e.copyPixels(this, this.rect, ExtendedBitmapData.ZERO_POINT, null, null, true);
    } catch {
      e = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    return e;
  }
};
