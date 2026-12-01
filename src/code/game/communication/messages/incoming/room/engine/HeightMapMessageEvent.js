var HeightMapMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HeightMapMessageEvent");
  }
  constructor(e) {
    super(e, HeightMapMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
