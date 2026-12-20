var CatalogWidgetSpinnerEvent = class extends FlashEvent {
  constructor(type, value = 1, skipSteps = null) {
    super(type);
    this._value = value;
    this._skipSteps = skipSteps;
  }
  static {
    __name(this, "CatalogWidgetSpinnerEvent");
  }
  static VALUE_CHANGED = "CWSE_VALUE_CHANGED";
  static RESET = "CWSE_RESET";
  static SHOW = "CWSE_SHOW";
  static HIDE = "CWSE_HIDE";
  static SET_MAX = "CWSE_SET_MAX";
  static SET_MIN = "CWSE_SET_MIN";
  get value() {
    return this._value;
  }
  get skipSteps() {
    return this._skipSteps;
  }
};
