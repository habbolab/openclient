var PlayListMessageParser = class {
  static {
    __name(this, "PlayListMessageParser");
  }
  _furniId = -1;
  _playList = -1;
  _r5c6ee8ddb52235 = [];
  get furniId() {
    return this._furniId;
  }
  get synchronizationCount() {
    return this._playList;
  }
  get playList() {
    return this._r5c6ee8ddb52235;
  }
  flush() {
    this._furniId = -1;
    this._playList = -1;
    this._r5c6ee8ddb52235 = [];
    return true;
  }
  parse(e) {
    this._playList = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = e.readString();
      let d = e.readString();
      this._r5c6ee8ddb52235.push(new PlayListEntry(a, s, o, d));
    }
    this._furniId = e.bytesAvailable >= 4 ? e.readInteger() : -1;
    return true;
  }
};
