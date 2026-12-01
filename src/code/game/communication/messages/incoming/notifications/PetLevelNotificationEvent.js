var PetLevelNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetLevelNotificationEvent");
  }
  constructor(e) {
    super(e, PetLevelNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
