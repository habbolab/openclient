var PetLevelUpdateMessageParser = class {
  static {
    __name(this, "PetLevelUpdateMessageParser");
  }
  _roomIndex = 0;
  _petId = 0;
  _level = 0;
  get roomIndex() {
    return this._roomIndex;
  }
  get petId() {
    return this._petId;
  }
  get level() {
    return this._level;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._roomIndex = e.readInteger();
    this._petId = e.readInteger();
    this._level = e.readInteger();
    return true;
  }
};
