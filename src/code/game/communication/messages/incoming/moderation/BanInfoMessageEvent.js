var BanInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BanInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, BanInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
