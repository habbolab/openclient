var ModBanMessageComposer = class ModBanMessageComposer {
  static {
    __name(this, "ModBanMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _data = [];
  constructor(e, t, r, a, s, o) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
    if (o !== ModBanMessageComposer.NO_ISSUE_ID) {
      this._data.push(o);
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
