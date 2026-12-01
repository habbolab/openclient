var ClubGiftNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClubGiftNotificationEvent");
  }
  constructor(e) {
    super(e, ClubGiftNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
