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
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    this._value = wrapper.readInteger();
    return true;
  }
};
