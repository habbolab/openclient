var PetRespectFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetRespectFailedEvent");
  }
  constructor(e) {
    super(e, PetRespectFailedParser);
  }
  getParser() {
    return this._parser;
  }
};
