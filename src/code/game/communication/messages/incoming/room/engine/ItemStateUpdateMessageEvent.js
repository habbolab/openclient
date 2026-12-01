var ItemStateUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemStateUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ItemStateUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
