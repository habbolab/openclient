var DiceValueMessageParser = class {
  static {
    __name(this, "DiceValueMessageParser");
  }
  _id = -1;
  _value = 0;
  get id() {
    return this._id;
  }
  get value() {
    return this._value;
  }
  flush() {
    this._id = -1;
    this._value = 0;
    return true;
  }
  parse(e) {
    return e ? ((this._id = e.readInteger()), (this._value = e.readInteger()), true) : false;
  }
};
