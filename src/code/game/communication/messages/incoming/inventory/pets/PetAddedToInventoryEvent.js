var PetAddedToInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetAddedToInventoryEvent");
  }
  constructor(e) {
    super(e, PetAddedToInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
