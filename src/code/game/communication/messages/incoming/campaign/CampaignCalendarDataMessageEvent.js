var CampaignCalendarDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CampaignCalendarDataMessageEvent");
  }
  constructor(callback) {
    super(callback, CampaignCalendarDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
