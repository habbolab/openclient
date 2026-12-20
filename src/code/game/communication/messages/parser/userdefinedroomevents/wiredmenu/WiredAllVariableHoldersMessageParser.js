var WiredAllVariableHoldersMessageParser = class {
  static {
    __name(this, "WiredAllVariableHoldersMessageParser");
  }
  _variableInfoAndHolders = null;
  flush() {
    this._variableInfoAndHolders = null;
    return true;
  }
  parse(wrapper) {
    wrapper.readInteger();
    this._variableInfoAndHolders = new VariableInfoAndHolders(wrapper);
    return true;
  }
  get variableInfoAndHolders() {
    return this._variableInfoAndHolders;
  }
};
