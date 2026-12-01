var CallForHelpResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpResultMessageEvent");
  }
  constructor(e) {
    super(e, CallForHelpResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
