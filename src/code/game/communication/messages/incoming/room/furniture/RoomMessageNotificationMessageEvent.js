var RoomMessageNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomMessageNotificationMessageEvent");
  }
  constructor(e) {
    super(e, RoomMessageNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
