var RentableSpaceRentOkMessageParser = class {
  static {
    __name(this, "RentableSpaceRentOkMessageParser");
  }
  _expiryTime = 0;
  get expiryTime() {
    return this._expiryTime;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._expiryTime = e.readInteger();
    return true;
  }
};
