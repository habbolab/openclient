var FloorHeightMapMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FloorHeightMapMessageEvent");
  }
  constructor(callback) {
    super(callback, FloorHeightMapMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
