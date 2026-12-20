var LibraryProgressEvent = class extends FlashProgressEvent {
  static {
    __name(this, "LibraryProgressEvent");
  }
  mElapsedTime;
  _fileName;
  constructor(fileName, bytesLoaded = 0, bytesTotal = 0, mElapsedTime = 0) {
    super(FlashProgressEvent.PROGRESS, false, false, bytesLoaded, bytesTotal);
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
