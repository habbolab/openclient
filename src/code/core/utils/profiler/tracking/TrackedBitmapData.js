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
  constructor(owner, t, r, a = true, s = 4294967295) {
    let o = t;
    let d = r;
    if (o * d > TrackedBitmapData.MAX_PIXELS) {
      o = TrackedBitmapData.DEFAULT_SIZE;
      d = TrackedBitmapData.DEFAULT_SIZE;
    } else {
      o = Math.max(TrackedBitmapData.MIN_WIDTH, Math.min(TrackedBitmapData.MAX_WIDTH, o));
      d = Math.max(TrackedBitmapData.MIN_HEIGHT, Math.min(TrackedBitmapData.MAX_HEIGHT, d));
    }
    super(o, d, a, s);
    TrackedBitmapData._numInstances += 1;
    TrackedBitmapData._allocatedByteCount += o * d * 4;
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
