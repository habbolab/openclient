var ThumbnailStatusMessageParser = class {
  static {
    __name(this, "ThumbnailStatusMessageParser");
  }
  _isOk = true;
  _isRenderLimitHit = false;
  isOk() {
    return this._isOk;
  }
  isRenderLimitHit() {
    return this._isRenderLimitHit;
  }
  flush() {
    this._isOk = true;
    this._isRenderLimitHit = false;
    return true;
  }
  parse(e) {
    if (e.bytesAvailable) {
      this._isOk = e.readBoolean();
      this._isRenderLimitHit = e.readBoolean();
    }
    return true;
  }
};
