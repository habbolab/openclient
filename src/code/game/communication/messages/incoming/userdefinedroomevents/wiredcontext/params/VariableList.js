var VariableList = class VariableList extends BaseVariableList {
  static {
    __name(this, "VariableList");
  }
  _variables;
  constructor(variables) {
    super();
    this._variables = variables;
  }
  static createFromMessage(wrapper) {
    let t = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) t.push(new WiredVariable(wrapper));
    return new VariableList(t);
  }
  get variables() {
    return this._variables;
  }
};
