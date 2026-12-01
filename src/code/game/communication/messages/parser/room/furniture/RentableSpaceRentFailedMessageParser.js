var RentableSpaceRentFailedMessageParser = class {
  static {
    __name(this, "RentableSpaceRentFailedMessageParser");
  }
  _reason = 0;
  get reason() {
    return this._reason;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._reason = e.readInteger();
    return true;
  }
};
