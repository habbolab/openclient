var WiredUserPermanentVariablesMessageParser = class {
  static {
    __name(this, "WiredUserPermanentVariablesMessageParser");
  }
  _list = null;
  flush() {
    this._list = null;
    return true;
  }
  parse(e) {
    this._list = new WiredUserPermanentVariablesList(e);
    return true;
  }
  get list() {
    return this._list;
  }
};
