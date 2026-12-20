var PetInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, PetInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
