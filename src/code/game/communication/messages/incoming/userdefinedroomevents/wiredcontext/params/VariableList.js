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
    let variables = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) variables.push(new WiredVariable(wrapper));
    return new VariableList(variables);
  }
  get variables() {
    return this._variables;
  }
};
