var OfficialSongIdMessageParser = class {
  static {
    __name(this, "OfficialSongIdMessageParser");
  }
  _songId = 0;
  _officialSongId = "";
  flush() {
    this._songId = 0;
    this._officialSongId = "";
    return true;
  }
  parse(wrapper) {
    this._officialSongId = wrapper.readString();
    this._songId = wrapper.readInteger();
    return true;
  }
  get songId() {
    return this._songId;
  }
  get officialSongId() {
    return this._officialSongId;
  }
};
