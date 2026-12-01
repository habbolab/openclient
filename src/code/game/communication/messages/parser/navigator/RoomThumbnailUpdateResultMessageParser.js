var RoomThumbnailUpdateResultMessageParser = class {
  static {
    __name(this, "RoomThumbnailUpdateResultMessageParser");
  }
  _flatId = 0;
  _resultCode = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    this._resultCode = e.readInteger();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get resultCode() {
    return this._resultCode;
  }
};
