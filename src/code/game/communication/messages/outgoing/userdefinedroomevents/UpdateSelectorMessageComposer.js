var UpdateSelectorMessageComposer = class {
  static {
    __name(this, "UpdateSelectorMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o, d, c, f, l) {
    this._data.push(e);
    this._data.push(t.length);
    for (let b of t) this._data.push(b);
    this._data.push(a);
    this._data.push(s.length);
    for (let b of s) this._data.push(b);
    this._data.push(d);
    this._data.push(c);
    this._data.push(f.length);
    for (let b of f) this._data.push(b);
    this._data.push(l.length);
    for (let b of l) this._data.push(b);
    this._data.push(r.length);
    for (let b of r) this._data.push(b);
    this._data.push(o.length);
    for (let b of o) this._data.push(b);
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
