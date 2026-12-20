var ClubGiftNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClubGiftNotificationEvent");
  }
  constructor(callback) {
    super(callback, ClubGiftNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
