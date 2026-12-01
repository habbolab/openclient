var WiredEnvironmentMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredEnvironmentMessageEvent");
  }
  constructor(e) {
    super(e, WiredEnvironmentMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
