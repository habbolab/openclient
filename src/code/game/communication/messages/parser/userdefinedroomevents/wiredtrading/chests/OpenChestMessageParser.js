var OpenChestMessageParser = class {
  static {
    __name(this, "OpenChestMessageParser");
  }
  _chestId = 0;
  flush() {
    this._chestId = 0;
    return true;
  }
  parse(e) {
    this._chestId = e.readInteger();
    return true;
  }
  get chestId() {
    return this._chestId;
  }
};
