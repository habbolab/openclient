var Game2FullGameStatusMessageParser = class {
  static {
    __name(this, "Game2FullGameStatusMessageParser");
  }
  _fullStatus = null;
  get fullStatus() {
    return this._fullStatus;
  }
  flush() {
    return false;
  }
  parse(e) {
    this._fullStatus = new FullGameStatusData(e);
    return true;
  }
};
