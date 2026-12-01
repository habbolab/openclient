var PlayListMessageParser = class {
  static {
    __name(this, "PlayListMessageParser");
  }
  _synchronizationCount = -1;
  _playList = [];
  get synchronizationCount() {
    return this._synchronizationCount;
  }
  get playList() {
    return this._playList;
  }
  flush() {
    this._synchronizationCount = -1;
    this._playList = [];
    return true;
  }
  parse(e) {
    this._synchronizationCount = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = e.readString();
      let d = e.readString();
      this._playList.push(new PlayListEntry(a, s, o, d));
    }
    return true;
  }
};
