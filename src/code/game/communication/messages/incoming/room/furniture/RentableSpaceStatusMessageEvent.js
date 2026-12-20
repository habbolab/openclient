var RentableSpaceStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RentableSpaceStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, RentableSpaceStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
