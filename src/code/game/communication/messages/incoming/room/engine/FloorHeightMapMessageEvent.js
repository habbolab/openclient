var FloorHeightMapMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FloorHeightMapMessageEvent");
  }
  constructor(e) {
    super(e, FloorHeightMapMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
