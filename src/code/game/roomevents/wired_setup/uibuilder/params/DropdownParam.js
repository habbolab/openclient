var DropdownParam = class {
  constructor(e, t = null, r = null, a = "", s = -1) {
    this._caption = e;
    this._options = t;
    this._onChangeCallback = r;
    this._showMoreLocalization = a;
    this._staticWidth = s;
  }
  static {
    __name(this, "DropdownParam");
  }
  get onChangeCallback() {
    return this._onChangeCallback;
  }
  get caption() {
    return this._caption;
  }
  get options() {
    return this._options;
  }
  get showMoreLocalization() {
    return this._showMoreLocalization;
  }
  get staticWidth() {
    return this._staticWidth;
  }
};
