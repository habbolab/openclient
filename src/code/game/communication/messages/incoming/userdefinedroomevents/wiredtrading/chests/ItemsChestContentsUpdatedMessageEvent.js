var ItemsChestContentsUpdatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsChestContentsUpdatedMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemsChestContentsUpdatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
