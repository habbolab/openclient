var PetRespectNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetRespectNotificationEvent");
  }
  constructor(callback) {
    super(callback, PetRespectNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
