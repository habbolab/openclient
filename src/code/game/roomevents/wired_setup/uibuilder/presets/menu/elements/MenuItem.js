var MenuItem = class {
  constructor(name, onClick, tooltip = "", hasCheckbox = false, selectedChange = null) {
    this._name = name;
    this._onClick = onClick;
    this._tooltip = tooltip;
    this._hasCheckbox = hasCheckbox;
    this._selectedChange = selectedChange;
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
