var WiredRoomLogsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRoomLogsEvent");
  }
  constructor(e) {
    super(e, WiredRoomLogsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
