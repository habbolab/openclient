var ScrSendKickbackInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ScrSendKickbackInfoMessageEvent");
  }
  constructor(e) {
    super(e, ScrSendKickbackInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
