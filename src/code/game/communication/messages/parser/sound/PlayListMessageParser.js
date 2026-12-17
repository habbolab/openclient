var PlayListMessageParser = class {
  static {
    __name(this, "PlayListMessageParser");
  }
  _synchronizationCount = -1;
  _playList = [];
  // patch 080-protocol-140-compat
  _furniId = -1;
  get furniId() {
    return this._furniId;
  }
  // end patch 080-protocol-140-compat
  get synchronizationCount() {
    return this._synchronizationCount;
  }
  get playList() {
    return this._playList;
  }
  flush() {
    this._synchronizationCount = -1;
    this._playList = [];
    // patch 080-protocol-140-compat
    this._furniId = -1;
    // end patch 080-protocol-140-compat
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
    // patch 080-protocol-140-compat
    this._furniId = e.bytesAvailable >= 4 ? e.readInteger() : -1;
    // end patch 080-protocol-140-compat
    return true;
  }
};
