var GuideTicketResolutionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideTicketResolutionMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideTicketResolutionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
