var CameraPublishStatusMessageParser = class {
  static {
    __name(this, "CameraPublishStatusMessageParser");
  }
  _isOk = false;
  _secondsToWait = 0;
  _extraDataId = null;
  isOk() {
    return this._isOk;
  }
  getSecondsToWait() {
    return this._secondsToWait;
  }
  getExtraDataId() {
    return this._extraDataId;
  }
  flush() {
    this._isOk = false;
    this._secondsToWait = 0;
    this._extraDataId = null;
    return true;
  }
  parse(e) {
    this._isOk = e.readBoolean();
    this._secondsToWait = e.readInteger();
    if (this._isOk && e.bytesAvailable) {
      this._extraDataId = e.readString();
    }
    return true;
  }
};
