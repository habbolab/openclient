var HeightMapMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HeightMapMessageEvent");
  }
  constructor(callback) {
    super(callback, HeightMapMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
