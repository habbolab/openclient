var InfoHotelClosedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InfoHotelClosedMessageEvent");
  }
  constructor(e) {
    super(e, InfoHotelClosedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
