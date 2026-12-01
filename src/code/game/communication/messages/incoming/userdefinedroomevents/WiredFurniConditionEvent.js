var WiredFurniConditionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniConditionEvent");
  }
  constructor(e) {
    super(e, WiredFurniConditionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
