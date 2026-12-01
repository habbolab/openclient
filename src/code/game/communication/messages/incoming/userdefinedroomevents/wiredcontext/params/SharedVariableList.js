var SharedVariableList = class extends BaseVariableList {
  static {
    __name(this, "SharedVariableList");
  }
  _sharedVariables = [];
  _variables = [];
  constructor(e) {
    super();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new SharedVariable(e);
      this._sharedVariables.push(a);
      this._variables.push(a.wiredVariable);
    }
  }
  get variables() {
    return this._variables;
  }
  get sharedVariables() {
    return this._sharedVariables;
  }
};
