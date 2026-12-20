var LibraryProgressEvent = class extends FlashProgressEvent {
  static {
    __name(this, "LibraryProgressEvent");
  }
  mElapsedTime;
  _fileName;
  constructor(fileName, t = 0, r = 0, mElapsedTime = 0) {
    super(FlashProgressEvent.PROGRESS, false, false, t, r);
    this._fileName = fileName;
    this.mElapsedTime = mElapsedTime;
  }
  get elapsedTime() {
    return this.mElapsedTime;
  }
  get fileName() {
    return this._fileName;
  }
};
