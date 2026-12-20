var ItemUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
