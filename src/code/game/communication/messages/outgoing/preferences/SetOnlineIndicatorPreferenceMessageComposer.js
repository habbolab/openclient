var SetOnlineIndicatorPreferenceMessageComposer = class {
  static {
    __name(this, "SetOnlineIndicatorPreferenceMessageComposer");
  }
  _array = [];
  constructor(onlineIndicator) {
    this._array.push(onlineIndicator);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};
