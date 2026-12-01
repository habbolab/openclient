var SetSoundSettingsComposer = class {
  static {
    __name(this, "SetSoundSettingsComposer");
  }
  _array = [];
  constructor(e, t, r) {
    this._array.push(r, t, e);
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
