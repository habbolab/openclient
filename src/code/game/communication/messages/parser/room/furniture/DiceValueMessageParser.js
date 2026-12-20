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
  parse(wrapper) {
    return wrapper ? ((this._id = wrapper.readInteger()), (this._value = wrapper.readInteger()), true) : false;
  }
};
