var VariableInfoAndValue = class {
  static {
    __name(this, "VariableInfoAndValue");
  }
  _value;
  _variable;
  constructor(wrapper) {
    this._variable = new WiredVariable(wrapper);
    this._value = wrapper.readInteger();
  }
  get variable() {
    return this._variable;
  }
  get value() {
    return this._value;
  }
};
