var CallForHelpDisabledNotifyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpDisabledNotifyMessageEvent");
  }
  constructor(e) {
    super(e, CallForHelpDisabledNotifyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
