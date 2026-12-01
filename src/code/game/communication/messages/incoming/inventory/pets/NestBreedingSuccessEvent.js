var NestBreedingSuccessEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NestBreedingSuccessEvent");
  }
  constructor(e) {
    super(e, NestBreedingSuccessParser);
  }
  getParser() {
    return this._parser;
  }
};
