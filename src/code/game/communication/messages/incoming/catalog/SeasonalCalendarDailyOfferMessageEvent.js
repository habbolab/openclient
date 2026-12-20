var SeasonalCalendarDailyOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SeasonalCalendarDailyOfferMessageEvent");
  }
  constructor(callback) {
    super(callback, SeasonalCalendarDailyOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
  get offer() {
    return this.getParser().offerData;
  }
  get pageId() {
    return this.getParser().pageId;
  }
};
