var CallForHelpReplyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpReplyMessageEvent");
  }
  constructor(e) {
    super(e, CallForHelpReplyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
