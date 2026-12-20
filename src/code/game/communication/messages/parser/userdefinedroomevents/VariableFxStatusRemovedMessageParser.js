var VariableFxStatusRemovedMessageParser = class {
  static {
    __name(this, "VariableFxStatusRemovedMessageParser");
  }
  _statuses = [];
  flush() {
    this._statuses = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._statuses = [];
    for (let i = 0; i < count; i++) this._statuses.push(new VariableFxStatusRemoveData(wrapper.readString()));
    return true;
  }
  get statuses() {
    return this._statuses;
  }
};
