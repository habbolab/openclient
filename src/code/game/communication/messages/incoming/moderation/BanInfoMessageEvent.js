var BanInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BanInfoMessageEvent");
  }
  constructor(e) {
    super(e, BanInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
