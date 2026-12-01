var HeightMapUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HeightMapUpdateMessageEvent");
  }
  constructor(e) {
    super(e, HeightMapUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
