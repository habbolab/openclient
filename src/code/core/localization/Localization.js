var Localization = class {
  constructor(manager, key, currentValue = null) {
    this._manager = manager;
    this._key = key;
    this._currentValue = currentValue;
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
  getValueWithParameter(e, value) {
    let map = new Map(this._parameters);
    map.set(e, { id: "%", value });
    return this.fillParameterValues(map);
  }
  setValue(currentValue) {
    this._currentValue = currentValue;
    this.updateListeners();
  }
  registerListener(localizable) {
    this._listeners ??= [];
    if (!this._listeners.includes(localizable)) {
      this._listeners.push(localizable);
    }
    localizable.localization = this._manager.interpolate(this.value ?? "");
  }
  removeListener(localizable) {
    if (this._listeners == null) return;
    let index = this._listeners.indexOf(localizable);
    if (index >= 0) {
      this._listeners.splice(index, 1);
    }
  }
  registerParameter(e, value, r = "%") {
    this._parameters ??= new globalThis.Map();
    this._parameters.set(e, { id: r, value });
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
        let regExp = new RegExp(d, "gim");
        t = t.replace(regExp, o.value);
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
          let regExp = new RegExp(`${o.id}\\{${s}\\|([^|]*)\\|([^|]*)\\|([^}]*)\\}`, "gim");
          let regExp2 = new RegExp(`${o.id}${o.id}`, "gim");
          t = t.replace(regExp, `$${f}`);
          t = t.replace(regExp2, o.value);
        }
      }
    let r = /%%%([A-Za-z0-9_])+%%%/g;
    let a = t.match(r);
    if (a != null)
      for (let i = a.length - 1; i >= 0; i--) {
        let o = a[i].substring(3, a[i].length - 3);
        let d = `${this._key}.${o}`;
        let localization = this._manager.getLocalization(d, o);
        t = t.replace(a[i], localization);
      }
    return t;
  }
};
