var MOTDNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MOTDNotificationEvent");
  }
  constructor(e) {
    super(e, MOTDNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
