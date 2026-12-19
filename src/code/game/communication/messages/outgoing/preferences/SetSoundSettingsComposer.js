var SetSoundSettingsComposer = class {
  static {
    __name(this, "SetSoundSettingsComposer");
  }
  _array = [];
  constructor(e, t, r, a = -1) {
    this._array.push(r, t, e);
    if (a >= 0) {
      this._array.push(a);
    }
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
