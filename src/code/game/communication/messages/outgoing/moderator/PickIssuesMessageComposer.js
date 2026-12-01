var PickIssuesMessageComposer = class {
  static {
    __name(this, "PickIssuesMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e.length);
    for (let s of e) this._data.push(s);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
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
