var ItemDataUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemDataUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemDataUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
