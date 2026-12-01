var PetRemovedFromInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetRemovedFromInventoryEvent");
  }
  constructor(e) {
    super(e, PetRemovedFromInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
