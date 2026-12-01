var InfoHotelClosingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InfoHotelClosingMessageEvent");
  }
  constructor(e) {
    super(e, InfoHotelClosingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
