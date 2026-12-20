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
    for (let i = 0; i < o.length; i++) this._data.push(o[i] | 0);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
