var RentableSpaceStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RentableSpaceStatusMessageEvent");
  }
  constructor(e) {
    super(e, RentableSpaceStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
