var ItemDataUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemDataUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ItemDataUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
