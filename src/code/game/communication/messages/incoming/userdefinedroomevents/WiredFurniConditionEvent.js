var WiredFurniConditionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniConditionEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniConditionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
