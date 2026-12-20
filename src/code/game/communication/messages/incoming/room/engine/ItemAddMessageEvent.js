var ItemAddMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemAddMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemAddMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
