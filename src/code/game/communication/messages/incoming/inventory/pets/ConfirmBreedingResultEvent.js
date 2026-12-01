var ConfirmBreedingResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConfirmBreedingResultEvent");
  }
  constructor(e) {
    super(e, ConfirmBreedingResultParser);
  }
  getParser() {
    return this._parser;
  }
};
