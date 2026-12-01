var CampaignCalendarDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CampaignCalendarDataMessageEvent");
  }
  constructor(e) {
    super(e, CampaignCalendarDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
