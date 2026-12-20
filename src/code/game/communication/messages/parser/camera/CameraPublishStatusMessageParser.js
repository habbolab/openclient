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
  parse(wrapper) {
    this._isOk = wrapper.readBoolean();
    this._secondsToWait = wrapper.readInteger();
    if (this._isOk && wrapper.bytesAvailable) {
      this._extraDataId = wrapper.readString();
    }
    return true;
  }
};
