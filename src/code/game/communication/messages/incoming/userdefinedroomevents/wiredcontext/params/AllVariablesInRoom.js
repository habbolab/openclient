var AllVariablesInRoom = class extends BaseVariableList {
  static {
    __name(this, "AllVariablesInRoom");
  }
  _hash;
  _variables = null;
  constructor(e) {
    super();
    this._hash = e.readInteger();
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
  synchronize(e) {
    this._variables = [];
    for (let t of e) this._variables.push(t);
  }
};
