var ScrSendUserInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ScrSendUserInfoEvent");
  }
  constructor(e) {
    super(e, ScrSendUserInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
