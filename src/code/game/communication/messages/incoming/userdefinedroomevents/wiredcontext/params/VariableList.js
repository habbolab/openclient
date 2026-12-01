var VariableList = class VariableList extends BaseVariableList {
  static {
    __name(this, "VariableList");
  }
  _variables;
  constructor(e) {
    super();
    this._variables = e;
  }
  static createFromMessage(e) {
    let t = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) t.push(new WiredVariable(e));
    return new VariableList(t);
  }
  get variables() {
    return this._variables;
  }
};
