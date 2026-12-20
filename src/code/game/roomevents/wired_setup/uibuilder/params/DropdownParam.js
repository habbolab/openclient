var DropdownParam = class {
  constructor(caption, options = null, onChangeCallback = null, showMoreLocalization = "", staticWidth = -1) {
    this._caption = caption;
    this._options = options;
    this._onChangeCallback = onChangeCallback;
    this._showMoreLocalization = showMoreLocalization;
    this._staticWidth = staticWidth;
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
