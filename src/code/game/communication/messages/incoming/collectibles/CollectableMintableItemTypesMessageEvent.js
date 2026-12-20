var CollectableMintableItemTypesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectableMintableItemTypesMessageEvent");
  }
  constructor(callback) {
    super(callback, CollectableMintableItemTypesMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
