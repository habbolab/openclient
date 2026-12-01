var LoginFailedHotelClosedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LoginFailedHotelClosedMessageEvent");
  }
  constructor(e) {
    super(e, LoginFailedHotelClosedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
