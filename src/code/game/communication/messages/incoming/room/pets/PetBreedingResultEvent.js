var PetBreedingResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetBreedingResultEvent");
  }
  constructor(callback) {
    super(callback, PetBreedingResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
