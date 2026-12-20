var CallForHelpPendingCallsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpPendingCallsMessageEvent");
  }
  constructor(callback) {
    super(callback, CallForHelpPendingCallsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
