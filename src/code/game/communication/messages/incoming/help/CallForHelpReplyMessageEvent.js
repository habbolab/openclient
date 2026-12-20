var CallForHelpReplyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpReplyMessageEvent");
  }
  constructor(callback) {
    super(callback, CallForHelpReplyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
