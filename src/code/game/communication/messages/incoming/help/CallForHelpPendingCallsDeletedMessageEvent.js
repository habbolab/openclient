var CallForHelpPendingCallsDeletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpPendingCallsDeletedMessageEvent");
  }
  constructor(callback) {
    super(callback, CallForHelpPendingCallsDeletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
