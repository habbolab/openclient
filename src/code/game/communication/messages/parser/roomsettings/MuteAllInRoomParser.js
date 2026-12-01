var MuteAllInRoomParser = class {
  static {
    __name(this, "MuteAllInRoomParser");
  }
  _allMuted = false;
  parse(e) {
    this._allMuted = e.readBoolean();
    return true;
  }
  get allMuted() {
    return this._allMuted;
  }
  flush() {
    return true;
  }
};
