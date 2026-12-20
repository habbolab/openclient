var extendedBitmapDataMarker = Symbol.for("habbo.room.ExtendedBitmapData");
var ExtendedBitmapData = class ExtendedBitmapData extends BitmapData {
  static {
    __name(this, "ExtendedBitmapData");
  }
  static ZERO_POINT = new FlashPoint(0, 0);
  _referenceCount = 0;
  _disposed = false;
  _releaseListeners = null;
  constructor(width, height, transparent = true, fillColor = 4294967295, createTexture = true) {
    super(width, height, transparent, fillColor, createTexture);
    Object.defineProperty(this, extendedBitmapDataMarker, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
  }
  static [Symbol.hasInstance](value) {
    return typeof value == "object" && value !== null && value[extendedBitmapDataMarker] === true;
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
  addReleaseListener(listener) {
    (this._releaseListeners ??= new Set()).add(listener);
  }
  removeReleaseListener(listener) {
    this._releaseListeners?.delete(listener);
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
      for (let listener of this._releaseListeners) listener();
      if (this._disposed) {
        this._releaseListeners = null;
      }
    }
  }
  clone() {
    let clonedBitmapData;
    try {
      clonedBitmapData = new ExtendedBitmapData(this.width, this.height, true, 16777215);
      clonedBitmapData.copyPixels(this, this.rect, ExtendedBitmapData.ZERO_POINT, null, null, true);
    } catch {
      clonedBitmapData = new ExtendedBitmapData(1, 1, true, 16777215);
    }
    return clonedBitmapData;
  }
};
