var WiredRoomStatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRoomStatsEvent");
  }
  constructor(callback) {
    super(callback, WiredRoomStatsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
