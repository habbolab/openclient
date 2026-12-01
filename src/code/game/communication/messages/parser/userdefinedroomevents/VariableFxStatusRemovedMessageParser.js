var VariableFxStatusRemovedMessageParser = class {
  static {
    __name(this, "VariableFxStatusRemovedMessageParser");
  }
  _statuses = [];
  flush() {
    this._statuses = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    this._statuses = [];
    for (let r = 0; r < t; r++) this._statuses.push(new VariableFxStatusRemoveData(e.readString()));
    return true;
  }
  get statuses() {
    return this._statuses;
  }
};
