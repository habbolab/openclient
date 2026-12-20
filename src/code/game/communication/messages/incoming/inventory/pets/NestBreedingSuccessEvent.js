var NestBreedingSuccessEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NestBreedingSuccessEvent");
  }
  constructor(callback) {
    super(callback, NestBreedingSuccessParser);
  }
  getParser() {
    return this._parser;
  }
};
