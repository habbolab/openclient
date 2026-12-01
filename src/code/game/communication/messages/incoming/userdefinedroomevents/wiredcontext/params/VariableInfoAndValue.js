var VariableInfoAndValue = class {
  static {
    __name(this, "VariableInfoAndValue");
  }
  _value;
  _variable;
  constructor(e) {
    this._variable = new WiredVariable(e);
    this._value = e.readInteger();
  }
  get variable() {
    return this._variable;
  }
  get value() {
    return this._value;
  }
};
