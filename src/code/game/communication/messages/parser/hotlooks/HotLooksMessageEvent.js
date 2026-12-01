var HotLooksMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HotLooksMessageEvent");
  }
  constructor(e) {
    super(e, HotLooksMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
