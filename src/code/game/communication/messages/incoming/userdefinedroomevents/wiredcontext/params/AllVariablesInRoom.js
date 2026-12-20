var AllVariablesInRoom = class extends BaseVariableList {
  static {
    __name(this, "AllVariablesInRoom");
  }
  _hash;
  _variables = null;
  constructor(wrapper) {
    super();
    this._hash = wrapper.readInteger();
  }
  get variables() {
    return this._variables;
  }
  get needsSynchronize() {
    return this._variables === null;
  }
  get hash() {
    return this._hash;
  }
  synchronize(variables) {
    this._variables = [];
    for (let variable of variables) this._variables.push(variable);
  }
};
