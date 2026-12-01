var MenuItem = class {
  constructor(e, t, r = "", a = false, s = null) {
    this._name = e;
    this._onClick = t;
    this._tooltip = r;
    this._hasCheckbox = a;
    this._selectedChange = s;
  }
  static {
    __name(this, "MenuItem");
  }
  get name() {
    return this._name;
  }
  get onClick() {
    return this._onClick;
  }
  get tooltip() {
    return this._tooltip;
  }
  get hasCheckbox() {
    return this._hasCheckbox;
  }
  get selectedChange() {
    return this._selectedChange;
  }
};
