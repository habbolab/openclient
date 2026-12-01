var CloseIssueDefaultActionMessageComposer = class {
  static {
    __name(this, "CloseIssueDefaultActionMessageComposer");
  }
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    this._data.push(t.length);
    for (let a of t) this._data.push(a);
    this._data.push(r);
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
