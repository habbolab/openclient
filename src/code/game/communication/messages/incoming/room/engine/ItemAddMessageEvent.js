var ItemAddMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemAddMessageEvent");
  }
  constructor(e) {
    super(e, ItemAddMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
