var PetBreedingResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetBreedingResultEvent");
  }
  constructor(e) {
    super(e, PetBreedingResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
