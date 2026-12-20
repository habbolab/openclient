var PetPlacingErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetPlacingErrorEvent");
  }
  constructor(callback) {
    super(callback, PetPlacingErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
