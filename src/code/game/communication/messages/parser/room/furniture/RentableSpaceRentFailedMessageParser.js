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
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    return true;
  }
};
