var Game2PlayerRematchesMessageParser = class {
  static {
    __name(this, "Game2PlayerRematchesMessageParser");
  }
  _userId = 0;
  get userId() {
    return this._userId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    return true;
  }
};
