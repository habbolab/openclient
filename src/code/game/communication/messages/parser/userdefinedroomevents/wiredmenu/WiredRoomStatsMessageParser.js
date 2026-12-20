var WiredRoomStatsMessageParser = class {
  static {
    __name(this, "WiredRoomStatsMessageParser");
  }
  _roomStats = null;
  flush() {
    this._roomStats = null;
    return true;
  }
  parse(wrapper) {
    this._roomStats = new WiredRoomStatsData(wrapper);
    return true;
  }
  get roomStats() {
    return this._roomStats;
  }
};
