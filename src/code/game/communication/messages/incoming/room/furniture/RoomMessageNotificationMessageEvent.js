var RoomMessageNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomMessageNotificationMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomMessageNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
