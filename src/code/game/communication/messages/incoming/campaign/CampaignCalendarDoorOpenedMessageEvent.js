var CampaignCalendarDoorOpenedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CampaignCalendarDoorOpenedMessageEvent");
  }
  constructor(e) {
    super(e, CampaignCalendarDoorOpenedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
