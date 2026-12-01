var ItemRemoveMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemRemoveMessageEvent");
  }
  constructor(e) {
    super(e, ItemRemoveMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
