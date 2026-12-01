var VariableFxConfigsRemovedMessageParser = class {
  static {
    __name(this, "VariableFxConfigsRemovedMessageParser");
  }
  _configIds = [];
  flush() {
    this._configIds = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    this._configIds = [];
    for (let r = 0; r < t; r++) this._configIds.push(e.readInteger());
    return true;
  }
  get configIds() {
    return this._configIds;
  }
};
