var WiredRoomLogsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRoomLogsEvent");
  }
  constructor(callback) {
    super(callback, WiredRoomLogsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
