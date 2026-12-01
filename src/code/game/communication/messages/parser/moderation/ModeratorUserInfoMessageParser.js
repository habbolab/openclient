var ModeratorUserInfoMessageParser = class {
  static {
    __name(this, "ModeratorUserInfoMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._data = new ModeratorUserInfoData(e);
    return true;
  }
};
