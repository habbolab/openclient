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
  parse(wrapper) {
    if (wrapper.bytesAvailable) {
      this._isOk = wrapper.readBoolean();
      this._isRenderLimitHit = wrapper.readBoolean();
    }
    return true;
  }
};
