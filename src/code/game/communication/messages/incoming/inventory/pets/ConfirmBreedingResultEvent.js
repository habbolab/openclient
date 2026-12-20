var ConfirmBreedingResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConfirmBreedingResultEvent");
  }
  constructor(callback) {
    super(callback, ConfirmBreedingResultParser);
  }
  getParser() {
    return this._parser;
  }
};
