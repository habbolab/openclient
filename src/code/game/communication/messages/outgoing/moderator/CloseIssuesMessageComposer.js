var CloseIssuesMessageComposer = class {
  static {
    __name(this, "CloseIssuesMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(t);
    this._data.push(e.length);
    for (let r of e) this._data.push(r);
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
