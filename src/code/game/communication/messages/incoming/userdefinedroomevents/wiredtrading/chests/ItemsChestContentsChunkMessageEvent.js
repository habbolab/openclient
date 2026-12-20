var ItemsChestContentsChunkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemsChestContentsChunkMessageEvent");
  }
  constructor(callback) {
    super(callback, ItemsChestContentsChunkMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
