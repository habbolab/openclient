var WiredAllVariableHoldersMessageParser = class {
  static {
    __name(this, "WiredAllVariableHoldersMessageParser");
  }
  _variableInfoAndHolders = null;
  flush() {
    this._variableInfoAndHolders = null;
    return true;
  }
  parse(e) {
    e.readInteger();
    this._variableInfoAndHolders = new VariableInfoAndHolders(e);
    return true;
  }
  get variableInfoAndHolders() {
    return this._variableInfoAndHolders;
  }
};
