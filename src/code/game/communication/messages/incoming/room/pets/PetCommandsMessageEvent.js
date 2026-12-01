var PetCommandsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetCommandsMessageEvent");
  }
  constructor(e) {
    super(e, PetCommandsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
