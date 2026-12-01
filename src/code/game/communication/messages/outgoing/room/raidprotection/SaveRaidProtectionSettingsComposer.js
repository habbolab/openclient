var SaveRaidProtectionSettingsComposer = class {
  static {
    __name(this, "SaveRaidProtectionSettingsComposer");
  }
  _array = [];
  constructor(e, t, r, a, s, o, d, c, f) {
    this._array.push(e);
    this._array.push(t);
    this._array.push(r);
    this._array.push(a);
    this._array.push(s);
    this._array.push(o);
    this._array.push(d);
    this._array.push(c);
    this._array.push(f);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};
