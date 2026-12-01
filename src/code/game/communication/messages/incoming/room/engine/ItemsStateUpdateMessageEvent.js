var ItemsStateUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsStateUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ItemsStateUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
