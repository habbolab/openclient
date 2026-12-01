var JukeboxSongDisksMessageParser = class {
  static {
    __name(this, "JukeboxSongDisksMessageParser");
  }
  _songDisks = new HabboMap();
  _maxLength = 0;
  get songDisks() {
    return this._songDisks;
  }
  get maxLength() {
    return this._maxLength;
  }
  flush() {
    this._songDisks.reset();
    this._maxLength = 0;
    return true;
  }
  parse(e) {
    this._maxLength = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      this._songDisks.add(a, s);
    }
    return true;
  }
};
