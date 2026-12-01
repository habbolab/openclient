var GuideTicketResolutionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideTicketResolutionMessageEvent");
  }
  constructor(e) {
    super(e, GuideTicketResolutionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
