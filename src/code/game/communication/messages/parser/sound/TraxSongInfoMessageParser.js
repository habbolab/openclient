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
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      e.readString();
      let s = e.readString();
      let o = e.readString();
      let d = e.readInteger();
      let c = e.readString();
      this._songs.push(new SongInfoEntry(a, d, s, c, o));
    }
    return true;
  }
};
