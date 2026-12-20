var PetBreedingEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetBreedingEvent");
  }
  constructor(callback) {
    super(callback, PetBreedingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
