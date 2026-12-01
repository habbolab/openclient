var WiredSetObjectVariableValueMessageComposer = class {
  static {
    __name(this, "WiredSetObjectVariableValueMessageComposer");
  }
  static ACTION_SET_VALUE = 0;
  static ACTION_CREATE = 1;
  static ACTION_DELETE = 2;
  _data = [];
  constructor(e, t, r, a, s) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
