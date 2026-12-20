var ItemsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
