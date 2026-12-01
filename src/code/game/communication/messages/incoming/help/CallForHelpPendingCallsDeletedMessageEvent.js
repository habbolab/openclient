var CallForHelpPendingCallsDeletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpPendingCallsDeletedMessageEvent");
  }
  constructor(e) {
    super(e, CallForHelpPendingCallsDeletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
