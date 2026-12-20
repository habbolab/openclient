var SharedVariableList = class extends BaseVariableList {
  static {
    __name(this, "SharedVariableList");
  }
  _sharedVariables = [];
  _variables = [];
  constructor(wrapper) {
    super();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let sharedVariable = new SharedVariable(wrapper);
      this._sharedVariables.push(sharedVariable);
      this._variables.push(sharedVariable.wiredVariable);
    }
  }
  get variables() {
    return this._variables;
  }
  get sharedVariables() {
    return this._sharedVariables;
  }
};
