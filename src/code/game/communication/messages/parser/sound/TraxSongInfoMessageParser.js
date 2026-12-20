var TraxSongInfoMessageParser = class {
  static {
    __name(this, "TraxSongInfoMessageParser");
  }
  _songs = [];
  get songs() {
    return this._songs;
  }
  flush() {
    this._songs = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      wrapper.readString();
      let s = wrapper.readString();
      let o = wrapper.readString();
      let d = wrapper.readInteger();
      let c = wrapper.readString();
      this._songs.push(new SongInfoEntry(a, d, s, c, o));
    }
    return true;
  }
};
