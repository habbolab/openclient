var ItemsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsMessageEvent");
  }
  constructor(e) {
    super(e, ItemsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
