var NoOwnedRoomsAlertMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NoOwnedRoomsAlertMessageEvent");
  }
  constructor(callback) {
    super(callback, NoOwnedRoomsAlertMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
