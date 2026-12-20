var PetLevelNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetLevelNotificationEvent");
  }
  constructor(callback) {
    super(callback, PetLevelNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
