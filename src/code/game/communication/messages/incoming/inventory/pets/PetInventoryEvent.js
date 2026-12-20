var PetInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetInventoryEvent");
  }
  constructor(callback) {
    super(callback, PetInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
