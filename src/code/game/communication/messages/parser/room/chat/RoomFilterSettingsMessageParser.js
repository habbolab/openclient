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
  parse(wrapper) {
    this._badWords = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._badWords.push(wrapper.readString());
    return false;
  }
};
