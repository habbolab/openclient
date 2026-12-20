var VariableInfoAndHolders = class {
  static {
    __name(this, "VariableInfoAndHolders");
  }
  _holders = [];
  _variable;
  constructor(wrapper) {
    this._variable = new WiredVariable(wrapper);
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._holders.push(new ObjectIdAndValuePair(wrapper));
  }
  get variable() {
    return this._variable;
  }
  get holders() {
    return this._holders;
  }
};
