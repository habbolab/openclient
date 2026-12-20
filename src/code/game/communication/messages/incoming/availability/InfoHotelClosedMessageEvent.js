var InfoHotelClosedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InfoHotelClosedMessageEvent");
  }
  constructor(callback) {
    super(callback, InfoHotelClosedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
