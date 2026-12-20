var ItemRemoveMultipleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemRemoveMultipleMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemRemoveMultipleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
