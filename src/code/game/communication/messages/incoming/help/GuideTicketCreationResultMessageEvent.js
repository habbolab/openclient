var GuideTicketCreationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideTicketCreationResultMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideTicketCreationResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
