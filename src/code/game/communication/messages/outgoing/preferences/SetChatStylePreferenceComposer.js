var SetChatStylePreferenceComposer = class {
  static {
    __name(this, "SetChatStylePreferenceComposer");
  }
  _array = [];
  constructor(e, t = 0) {
    this._array.push(e);
    this._array.push(t);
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
