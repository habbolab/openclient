var PetLevelUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetLevelUpdateEvent");
  }
  constructor(e) {
    super(e, PetLevelUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
