var PetRespectFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetRespectFailedEvent");
  }
  constructor(callback) {
    super(callback, PetRespectFailedParser);
  }
  getParser() {
    return this._parser;
  }
};
