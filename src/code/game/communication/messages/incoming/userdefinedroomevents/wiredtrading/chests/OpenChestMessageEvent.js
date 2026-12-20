var OpenChestMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenChestMessageEvent");
  }
  constructor(callback) {
    super(callback, OpenChestMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
