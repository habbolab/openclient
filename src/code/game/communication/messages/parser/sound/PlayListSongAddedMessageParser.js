var PlayListSongAddedMessageParser = class {
  static {
    __name(this, "PlayListSongAddedMessageParser");
  }
  _entry = null;
  get entry() {
    return this._entry;
  }
  flush() {
    this._entry = null;
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readString();
    let s = e.readString();
    this._entry = new PlayListEntry(t, r, a, s);
    return true;
  }
};
