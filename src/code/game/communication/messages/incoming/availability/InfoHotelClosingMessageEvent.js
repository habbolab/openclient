var InfoHotelClosingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InfoHotelClosingMessageEvent");
  }
  constructor(callback) {
    super(callback, InfoHotelClosingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
