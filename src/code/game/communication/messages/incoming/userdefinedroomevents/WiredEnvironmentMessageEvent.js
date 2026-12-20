var WiredEnvironmentMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredEnvironmentMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredEnvironmentMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
