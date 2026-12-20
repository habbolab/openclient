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
  parse(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    let s = wrapper.readString();
    this._entry = new PlayListEntry(t, r, a, s);
    return true;
  }
};
