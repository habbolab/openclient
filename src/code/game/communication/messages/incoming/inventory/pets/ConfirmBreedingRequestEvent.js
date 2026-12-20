var ConfirmBreedingRequestEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConfirmBreedingRequestEvent");
  }
  constructor(callback) {
    super(callback, ConfirmBreedingRequestParser);
  }
  getParser() {
    return this._parser;
  }
};
