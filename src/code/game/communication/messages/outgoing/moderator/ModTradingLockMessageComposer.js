var ModTradingLockMessageComposer = class ModTradingLockMessageComposer {
  static {
    __name(this, "ModTradingLockMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _data = [];
  constructor(e, t, r, a, s) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    if (s !== ModTradingLockMessageComposer.NO_ISSUE_ID) {
      this._data.push(s);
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
