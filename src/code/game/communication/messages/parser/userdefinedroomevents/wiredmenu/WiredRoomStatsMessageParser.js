var WiredRoomStatsMessageParser = class {
  static {
    __name(this, "WiredRoomStatsMessageParser");
  }
  _roomStats = null;
  flush() {
    this._roomStats = null;
    return true;
  }
  parse(e) {
    this._roomStats = new WiredRoomStatsData(e);
    return true;
  }
  get roomStats() {
    return this._roomStats;
  }
};
