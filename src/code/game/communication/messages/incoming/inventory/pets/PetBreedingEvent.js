var PetBreedingEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetBreedingEvent");
  }
  constructor(e) {
    super(e, PetBreedingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
