var ItemStateUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemStateUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemStateUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
