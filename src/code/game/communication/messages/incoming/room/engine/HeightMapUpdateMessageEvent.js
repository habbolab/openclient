var HeightMapUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HeightMapUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, HeightMapUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
