var ItemsStateUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsStateUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemsStateUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
