var NoOwnedRoomsAlertMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NoOwnedRoomsAlertMessageEvent");
  }
  constructor(e) {
    super(e, NoOwnedRoomsAlertMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
