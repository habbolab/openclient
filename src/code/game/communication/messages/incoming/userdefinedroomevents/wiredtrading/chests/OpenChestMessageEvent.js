var OpenChestMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenChestMessageEvent");
  }
  constructor(e) {
    super(e, OpenChestMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
