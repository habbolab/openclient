var Localization = class {
  constructor(e, t, r = null) {
    this._manager = e;
    this._key = t;
    this._currentValue = r;
  }
  static {
    __name(this, "Localization");
  }
  _parameters = null;
  _listeners = null;
  get isInitialized() {
    return this._currentValue != null;
  }
  get value() {
    return this.fillParameterValues();
  }
  get raw() {
    return this._currentValue;
  }
  getValueWithParameter(e, t) {
    let r = new Map(this._parameters);
    r.set(e, { id: "%", value: t });
    return this.fillParameterValues(r);
  }
  setValue(e) {
    this._currentValue = e;
    this.updateListeners();
  }
  registerListener(e) {
    this._listeners ??= [];
    if (!this._listeners.includes(e)) {
      this._listeners.push(e);
    }
    e.localization = this._manager.interpolate(this.value ?? "");
  }
  removeListener(e) {
    if (this._listeners == null) return;
    let t = this._listeners.indexOf(e);
    if (t >= 0) {
      this._listeners.splice(t, 1);
    }
  }
  registerParameter(e, t, r = "%") {
    this._parameters ??= new globalThis.Map();
    this._parameters.set(e, { id: r, value: t });
    this.updateListeners();
  }
  updateListeners() {
    let e = this._manager.interpolate(this.value ?? "");
    for (let t of this._listeners ?? []) t.localization = e;
  }
  fillParameterValues(e = this._parameters) {
    let t = this._currentValue;
    if (t == null) return null;
    if (e != null)
      for (let [s, o] of e) {
        let d = `${o.id}${s}${o.id}`;
        let c = new RegExp(d, "gim");
        t = t.replace(c, o.value);
        if (t.toLowerCase().includes(`${o.id}{${s}`)) {
          let f = 3;
          switch (Number.parseInt(o.value, 10)) {
            case 0:
              f = 1;
              break;
            case 1:
              f = 2;
              break;
          }
          let l = new RegExp(`${o.id}\\{${s}\\|([^|]*)\\|([^|]*)\\|([^}]*)\\}`, "gim");
          let b = new RegExp(`${o.id}${o.id}`, "gim");
          t = t.replace(l, `$${f}`);
          t = t.replace(b, o.value);
        }
      }
    let r = /%%%([A-Za-z0-9_])+%%%/g;
    let a = t.match(r);
    if (a != null)
      for (let s = a.length - 1; s >= 0; s--) {
        let o = a[s].substring(3, a[s].length - 3);
        let d = `${this._key}.${o}`;
        let c = this._manager.getLocalization(d, o);
        t = t.replace(a[s], c);
      }
    return t;
  }
};
