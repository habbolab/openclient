var ItemRemoveMultipleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemRemoveMultipleMessageEvent");
  }
  constructor(e) {
    super(e, ItemRemoveMultipleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
