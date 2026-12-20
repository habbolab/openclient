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
  parse(wrapper) {
    this._maxLength = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let diskId = wrapper.readInteger();
      let songId = wrapper.readInteger();
      this._songDisks.add(diskId, songId);
    }
    return true;
  }
};
