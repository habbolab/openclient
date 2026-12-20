var PetReceivedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetReceivedMessageEvent");
  }
  constructor(callback) {
    super(callback, PetReceivedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
