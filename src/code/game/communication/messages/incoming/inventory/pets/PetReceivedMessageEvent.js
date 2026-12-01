var PetReceivedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetReceivedMessageEvent");
  }
  constructor(e) {
    super(e, PetReceivedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
