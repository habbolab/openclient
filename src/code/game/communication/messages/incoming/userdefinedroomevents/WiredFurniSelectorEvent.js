var WiredFurniSelectorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniSelectorEvent");
  }
  constructor(e) {
    super(e, WiredFurniSelectorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
