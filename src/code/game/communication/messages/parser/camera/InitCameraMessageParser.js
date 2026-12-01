var InitCameraMessageParser = class {
  static {
    __name(this, "InitCameraMessageParser");
  }
  _creditPrice = 0;
  _ducketPrice = 0;
  _publishDucketPrice = 0;
  getCreditPrice() {
    return this._creditPrice;
  }
  getDucketPrice() {
    return this._ducketPrice;
  }
  getPublishDucketPrice() {
    return this._publishDucketPrice;
  }
  flush() {
    this._creditPrice = 0;
    this._ducketPrice = 0;
    this._publishDucketPrice = 0;
    return true;
  }
  parse(e) {
    this._creditPrice = e.readInteger();
    this._ducketPrice = e.readInteger();
    if (e.bytesAvailable > 0) {
      this._publishDucketPrice = e.readInteger();
    }
    return true;
  }
};
