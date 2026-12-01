var UpdateForumSettingsMessageComposer = class {
  static {
    __name(this, "UpdateForumSettingsMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a, s) {
    this._array = [e, t, r, a, s];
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
