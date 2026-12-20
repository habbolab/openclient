var WiredUserPermanentVariablesMessageParser = class {
  static {
    __name(this, "WiredUserPermanentVariablesMessageParser");
  }
  _list = null;
  flush() {
    this._list = null;
    return true;
  }
  parse(wrapper) {
    this._list = new WiredUserPermanentVariablesList(wrapper);
    return true;
  }
  get list() {
    return this._list;
  }
};
