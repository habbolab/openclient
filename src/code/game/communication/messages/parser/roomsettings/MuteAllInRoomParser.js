var MuteAllInRoomParser = class {
  static {
    __name(this, "MuteAllInRoomParser");
  }
  _allMuted = false;
  parse(wrapper) {
    this._allMuted = wrapper.readBoolean();
    return true;
  }
  get allMuted() {
    return this._allMuted;
  }
  flush() {
    return true;
  }
};
