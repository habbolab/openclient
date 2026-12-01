var RoomFilterSettingsMessageParser = class {
  static {
    __name(this, "RoomFilterSettingsMessageParser");
  }
  _badWords = [];
  get badWords() {
    return this._badWords;
  }
  flush() {
    return false;
  }
  parse(e) {
    this._badWords = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._badWords.push(e.readString());
    return false;
  }
};
