var WiredFurniContextMenuMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniContextMenuMessageEvent");
  }
  constructor(e) {
    super(e, WiredFurniContextMenuMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
