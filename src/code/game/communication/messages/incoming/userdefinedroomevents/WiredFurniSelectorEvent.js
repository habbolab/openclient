var WiredFurniSelectorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniSelectorEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniSelectorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
