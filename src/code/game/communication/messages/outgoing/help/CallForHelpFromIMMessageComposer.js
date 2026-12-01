var CallForHelpFromIMMessageComposer = class {
  static {
    __name(this, "CallForHelpFromIMMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a.length / 2);
    this._data = this._data.concat(a);
    this._data.push(s);
    this._data.push(o);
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
