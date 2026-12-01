var CarryObjectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CarryObjectMessageEvent");
  }
  constructor(e) {
    super(e, CarryObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
