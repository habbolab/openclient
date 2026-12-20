var WiredFurniAddonEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniAddonEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniAddonMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
