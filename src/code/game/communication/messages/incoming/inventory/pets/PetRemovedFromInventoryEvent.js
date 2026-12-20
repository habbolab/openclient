var PetRemovedFromInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetRemovedFromInventoryEvent");
  }
  constructor(callback) {
    super(callback, PetRemovedFromInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
