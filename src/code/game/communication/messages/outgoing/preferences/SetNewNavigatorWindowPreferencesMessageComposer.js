var SetNewNavigatorWindowPreferencesMessageComposer = class {
  static {
    __name(this, "SetNewNavigatorWindowPreferencesMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a, s, o) {
    this._array.push(e, t, r, a, s, o);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
