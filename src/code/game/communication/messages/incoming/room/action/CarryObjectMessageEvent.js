var CarryObjectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CarryObjectMessageEvent");
  }
  constructor(callback) {
    super(callback, CarryObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
