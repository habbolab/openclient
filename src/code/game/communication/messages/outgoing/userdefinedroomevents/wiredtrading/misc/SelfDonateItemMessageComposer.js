var SelfDonateItemMessageComposer = class {
  static {
    __name(this, "SelfDonateItemMessageComposer");
  }
  _data = [];
  // patch 080-protocol-140-compat
  constructor(e, t, r, a, s = "") {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r ?? "");
    this._data.push(a);
    let p = parseInt(String(globalThis.__ocProtocol?.hello?.release ?? globalThis.__ocProtocol?.release ?? ""), 10);
    if (p >= 138) this._data.push(s ?? "");
  }
  // end patch 080-protocol-140-compat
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
