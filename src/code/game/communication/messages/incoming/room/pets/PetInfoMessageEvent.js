var PetInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetInfoMessageEvent");
  }
  constructor(e) {
    super(e, PetInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
