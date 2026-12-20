var RentableSpaceRentOkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RentableSpaceRentOkMessageEvent");
  }
  constructor(callback) {
    super(callback, RentableSpaceRentOkMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
