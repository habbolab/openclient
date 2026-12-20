var MOTDNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MOTDNotificationEvent");
  }
  constructor(callback) {
    super(callback, MOTDNotificationParser);
  }
  getParser() {
    return this._parser;
  }
};
