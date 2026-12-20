var SetNewNavigatorWindowPreferencesMessageComposer = class {
  static {
    __name(this, "SetNewNavigatorWindowPreferencesMessageComposer");
  }
  _array = [];
  constructor(x, y, width, height, leftPaneHidden, resultsMode) {
    this._array.push(x, y, width, height, leftPaneHidden, resultsMode);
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
