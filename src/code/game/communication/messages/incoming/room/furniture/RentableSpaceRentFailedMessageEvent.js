var RentableSpaceRentFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RentableSpaceRentFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, RentableSpaceRentFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
