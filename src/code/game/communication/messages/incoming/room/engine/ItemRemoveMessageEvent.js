var ItemRemoveMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemRemoveMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemRemoveMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
