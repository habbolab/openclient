var CallForHelpPendingCallsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpPendingCallsMessageEvent");
  }
  constructor(e) {
    super(e, CallForHelpPendingCallsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
