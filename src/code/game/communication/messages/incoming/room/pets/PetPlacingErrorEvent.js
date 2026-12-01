var PetPlacingErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetPlacingErrorEvent");
  }
  constructor(e) {
    super(e, PetPlacingErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
