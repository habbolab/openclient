var GuideTicketCreationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideTicketCreationResultMessageEvent");
  }
  constructor(e) {
    super(e, GuideTicketCreationResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
