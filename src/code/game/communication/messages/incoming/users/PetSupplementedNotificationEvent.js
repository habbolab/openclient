var PetSupplementedNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetSupplementedNotificationEvent");
  }
  constructor(e) {
    super(e, PetSupplementedNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
