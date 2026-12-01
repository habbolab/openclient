var PetInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetInventoryEvent");
  }
  constructor(e) {
    super(e, PetInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
