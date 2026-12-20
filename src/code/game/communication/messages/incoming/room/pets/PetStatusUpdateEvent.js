var PetStatusUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetStatusUpdateEvent");
  }
  constructor(callback) {
    super(callback, PetStatusUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
