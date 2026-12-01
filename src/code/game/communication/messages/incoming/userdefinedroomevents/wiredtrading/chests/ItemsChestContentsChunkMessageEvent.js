var ItemsChestContentsChunkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsChestContentsChunkMessageEvent");
  }
  constructor(e) {
    super(e, ItemsChestContentsChunkMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
