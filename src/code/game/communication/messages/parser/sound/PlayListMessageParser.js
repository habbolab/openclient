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
  parse(wrapper) {
    this._playList = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      let o = wrapper.readString();
      let d = wrapper.readString();
      this._r5c6ee8ddb52235.push(new PlayListEntry(a, s, o, d));
    }
    this._furniId = wrapper.bytesAvailable >= 4 ? wrapper.readInteger() : -1;
    return true;
  }
};
