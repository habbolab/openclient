var RentableSpaceRentFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RentableSpaceRentFailedMessageEvent");
  }
  constructor(e) {
    super(e, RentableSpaceRentFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
