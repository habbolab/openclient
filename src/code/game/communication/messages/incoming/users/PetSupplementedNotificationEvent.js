var PetSupplementedNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetSupplementedNotificationEvent");
  }
  constructor(callback) {
    super(callback, PetSupplementedNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
