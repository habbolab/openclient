var WiredFurniContextMenuMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniContextMenuMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniContextMenuMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
