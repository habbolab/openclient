var CallForHelpResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpResultMessageEvent");
  }
  constructor(callback) {
    super(callback, CallForHelpResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
