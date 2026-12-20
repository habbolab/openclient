var PetAddedToInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetAddedToInventoryEvent");
  }
  constructor(callback) {
    super(callback, PetAddedToInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
