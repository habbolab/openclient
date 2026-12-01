var GamePlayerValueMessageParser = class {
  static {
    __name(this, "GamePlayerValueMessageParser");
  }
  _userId = 0;
  _value = 0;
  get userId() {
    return this._userId;
  }
  get value() {
    return this._value;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._userId = e.readInteger();
    this._value = e.readInteger();
    return true;
  }
};
