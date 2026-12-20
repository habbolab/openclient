var ScrSendKickbackInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ScrSendKickbackInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, ScrSendKickbackInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
