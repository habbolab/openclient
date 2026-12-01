var ItemsChestContentsUpdatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsChestContentsUpdatedMessageEvent");
  }
  constructor(e) {
    super(e, ItemsChestContentsUpdatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
