var WiredVariablesForObjectMessageParser = class {
  static {
    __name(this, "WiredVariablesForObjectMessageParser");
  }
  _data = null;
  flush() {
    this._data = null;
    return true;
  }
  parse(wrapper) {
    this._data = new WiredObjectInspectionData(wrapper);
    return true;
  }
  get data() {
    return this._data;
  }
};
