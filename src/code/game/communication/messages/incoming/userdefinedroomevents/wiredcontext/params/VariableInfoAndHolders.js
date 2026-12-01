var VariableInfoAndHolders = class {
  static {
    __name(this, "VariableInfoAndHolders");
  }
  _holders = [];
  _variable;
  constructor(e) {
    this._variable = new WiredVariable(e);
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._holders.push(new ObjectIdAndValuePair(e));
  }
  get variable() {
    return this._variable;
  }
  get holders() {
    return this._holders;
  }
};
