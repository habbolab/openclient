var ReleaseIssuesMessageComposer = class {
  static {
    __name(this, "ReleaseIssuesMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e.length);
    for (let t of e) this._data.push(t);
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
