var WiredRoomStatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRoomStatsEvent");
  }
  constructor(e) {
    super(e, WiredRoomStatsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
