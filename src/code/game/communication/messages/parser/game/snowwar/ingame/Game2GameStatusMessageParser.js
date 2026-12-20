var Game2GameStatusMessageParser = class {
  static {
    __name(this, "Game2GameStatusMessageParser");
  }
  _status = null;
  get status() {
    return this._status;
  }
  flush() {
    return false;
  }
  parse(wrapper) {
    this._status = new GameStatusData(wrapper);
    return true;
  }
};
