var HotLooksMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HotLooksMessageEvent");
  }
  constructor(callback) {
    super(callback, HotLooksMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
