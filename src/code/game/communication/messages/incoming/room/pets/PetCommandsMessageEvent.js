var PetCommandsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetCommandsMessageEvent");
  }
  constructor(callback) {
    super(callback, PetCommandsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
