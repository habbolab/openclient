var CollectableMintableItemTypesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectableMintableItemTypesMessageEvent");
  }
  constructor(e) {
    super(e, CollectableMintableItemTypesMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
