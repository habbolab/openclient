var PetRespectNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetRespectNotificationEvent");
  }
  constructor(e) {
    super(e, PetRespectNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
