var PetStatusUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetStatusUpdateEvent");
  }
  constructor(e) {
    super(e, PetStatusUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
