var LibraryProgressEvent = class extends FlashProgressEvent {
  static {
    __name(this, "LibraryProgressEvent");
  }
  mElapsedTime;
  _fileName;
  constructor(e, t = 0, r = 0, a = 0) {
    super(FlashProgressEvent.PROGRESS, false, false, t, r);
    this._fileName = e;
    this.mElapsedTime = a;
  }
  get elapsedTime() {
    return this.mElapsedTime;
  }
  get fileName() {
    return this._fileName;
  }
};
