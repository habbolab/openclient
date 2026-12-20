var TrackedBitmapData = class TrackedBitmapData extends BitmapData {
  static {
    __name(this, "TrackedBitmapData");
  }
  static MAX_PIXELS = 16777215;
  static MAX_WIDTH = 8191;
  static MAX_HEIGHT = 8191;
  static MIN_WIDTH = 1;
  static MIN_HEIGHT = 1;
  static DEFAULT_SIZE = 4095;
  static ZERO_POINT = new FlashPoint();
  static _numInstances = 0;
  static _allocatedByteCount = 0;
  _bitmapDisposed = false;
  _owner;
  static get numInstances() {
    return this._numInstances;
  }
  static get allocatedByteCount() {
    return this._allocatedByteCount;
  }
  constructor(owner, width, height, transparent = true, fillColor = 4294967295) {
    let bitmapWidth = width;
    let bitmapHeight = height;
    if (bitmapWidth * bitmapHeight > TrackedBitmapData.MAX_PIXELS) {
      bitmapWidth = TrackedBitmapData.DEFAULT_SIZE;
      bitmapHeight = TrackedBitmapData.DEFAULT_SIZE;
    } else {
      bitmapWidth = Math.max(TrackedBitmapData.MIN_WIDTH, Math.min(TrackedBitmapData.MAX_WIDTH, bitmapWidth));
      bitmapHeight = Math.max(TrackedBitmapData.MIN_HEIGHT, Math.min(TrackedBitmapData.MAX_HEIGHT, bitmapHeight));
    }
    super(bitmapWidth, bitmapHeight, transparent, fillColor);
    TrackedBitmapData._numInstances += 1;
    TrackedBitmapData._allocatedByteCount += bitmapWidth * bitmapHeight * 4;
    this._owner = owner;
  }
  dispose() {
    if (!this._bitmapDisposed) {
      TrackedBitmapData._allocatedByteCount -= this.width * this.height * 4;
      TrackedBitmapData._numInstances -= 1;
      this._bitmapDisposed = true;
      this._owner = null;
      super.dispose();
    }
  }
  clone() {
    if (this._bitmapDisposed) return null;
    let trackedBitmapData = new TrackedBitmapData(this._owner, this.width, this.height, this.transparent);
    trackedBitmapData.copyPixels(this, this.rect, TrackedBitmapData.ZERO_POINT);
    return trackedBitmapData;
  }
};
