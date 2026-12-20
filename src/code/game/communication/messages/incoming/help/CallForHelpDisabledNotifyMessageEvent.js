var CallForHelpDisabledNotifyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CallForHelpDisabledNotifyMessageEvent");
  }
  constructor(callback) {
    super(callback, CallForHelpDisabledNotifyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
