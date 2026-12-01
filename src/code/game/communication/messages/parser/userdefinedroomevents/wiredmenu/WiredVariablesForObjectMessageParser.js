var WiredVariablesForObjectMessageParser = class {
  static {
    __name(this, "WiredVariablesForObjectMessageParser");
  }
  _data = null;
  flush() {
    this._data = null;
    return true;
  }
  parse(e) {
    this._data = new WiredObjectInspectionData(e);
    return true;
  }
  get data() {
    return this._data;
  }
};
