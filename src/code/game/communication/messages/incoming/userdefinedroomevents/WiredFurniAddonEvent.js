var WiredFurniAddonEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniAddonEvent");
  }
  constructor(e) {
    super(e, WiredFurniAddonMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
