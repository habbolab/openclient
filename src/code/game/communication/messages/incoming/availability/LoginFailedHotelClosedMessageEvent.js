var LoginFailedHotelClosedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LoginFailedHotelClosedMessageEvent");
  }
  constructor(callback) {
    super(callback, LoginFailedHotelClosedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
