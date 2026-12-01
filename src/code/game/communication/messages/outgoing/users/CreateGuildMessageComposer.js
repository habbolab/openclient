var CreateGuildMessageComposer = class {
  static {
    __name(this, "CreateGuildMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
    this._data.push(o.length);
    for (let d = 0; d < o.length; d++) this._data.push(o[d] | 0);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
