var ModMuteMessageComposer = class ModMuteMessageComposer {
  static {
    __name(this, "ModMuteMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    if (a !== ModMuteMessageComposer.NO_ISSUE_ID) {
      this._data.push(a);
    }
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
