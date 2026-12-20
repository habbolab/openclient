var CampaignCalendarDoorOpenedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CampaignCalendarDoorOpenedMessageEvent");
  }
  constructor(callback) {
    super(callback, CampaignCalendarDoorOpenedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
