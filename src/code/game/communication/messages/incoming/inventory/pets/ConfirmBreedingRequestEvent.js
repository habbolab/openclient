var ConfirmBreedingRequestEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConfirmBreedingRequestEvent");
  }
  constructor(e) {
    super(e, ConfirmBreedingRequestParser);
  }
  getParser() {
    return this._parser;
  }
};
