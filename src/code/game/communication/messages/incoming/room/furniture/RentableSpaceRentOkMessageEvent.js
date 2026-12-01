var RentableSpaceRentOkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RentableSpaceRentOkMessageEvent");
  }
  constructor(e) {
    super(e, RentableSpaceRentOkMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
