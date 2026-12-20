var PetLevelUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetLevelUpdateEvent");
  }
  constructor(callback) {
    super(callback, PetLevelUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
