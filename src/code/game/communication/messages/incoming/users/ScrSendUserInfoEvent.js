var ScrSendUserInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ScrSendUserInfoEvent");
  }
  constructor(callback) {
    super(callback, ScrSendUserInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
