var VariableFxConfigsRemovedMessageParser = class {
  static {
    __name(this, "VariableFxConfigsRemovedMessageParser");
  }
  _configIds = [];
  flush() {
    this._configIds = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._configIds = [];
    for (let i = 0; i < count; i++) this._configIds.push(wrapper.readInteger());
    return true;
  }
  get configIds() {
    return this._configIds;
  }
};
