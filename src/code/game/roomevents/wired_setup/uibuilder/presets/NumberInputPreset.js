var NumberInputPreset = class NumberInputPreset extends WiredUIPreset {
  static {
    __name(this, "NumberInputPreset");
  }
  _anchorWindow;
  _textField;
  _param;
  _validValue = 0;
  _latestValidValueStr = "";
  _min = 0;
  _max = 0;
  _precision = 0;
  _endsWithFive = false;
  _fieldMargin = 0;
  _originalBorderColor = 0;
  _onValueChange = null;
  _ignoreListeners = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(param) {
    this._anchorWindow = this._presetWiredStyle.createTextInputView();
    this._anchorWindow.enableLookupCache();
    this._textField = this._anchorWindow.findChildByName("field");
    this._param = param;
    this._fieldMargin = this._anchorWindow.width - this._textField.width;
    if (param.width >= 0) {
      this._anchorWindow.width = param.width + this._fieldMargin;
    }
    this.setValidation(param.min, param.max, param.precision, param.endsWithFive);
    if (param.tooltip != null) {
      this._textField.toolTipCaption = param.tooltip;
    }
    this.captureOriginalInputState();
    this.setValue(param.initialValue);
    this._textField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onTextChange);
  }
  set onValueChange(onValueChange) {
    this._onValueChange = onValueChange;
  }
  setValidation(e, t, precision, a) {
    e |= 0;
    t |= 0;
    precision |= 0;
    this._endsWithFive = !!a;
    this._min = (a ? e * 5 : e) | 0;
    this._max = (a ? t * 5 : t) | 0;
    this._precision = precision;
    this._textField.restrict = `0123456789${e < 0 ? "\\-" : ""}${precision > 0 ? ",." : ""}${this._param.nonDecimalNotations ? "xba-fA-F" : ""}`;
  }
  displayValue(e) {
    let t = e.toString();
    if (this._precision > 0) {
      for (; t.length < this._precision + 1;) t = `0${t}`;
      for (
        t = `${t.substring(0, t.length - this._precision)}.${t.substring(t.length - this._precision)}`;
        t.endsWith("0");
      )
        t = t.substring(0, t.length - 1);
      if (t.endsWith(".")) {
        t = t.substring(0, t.length - 1);
      }
    }
    if (this._precision < 0) for (let i = 0; i > this._precision; i -= 1) t += "0";
    return t;
  }
  setValue(validValue) {
    this._ignoreListeners = true;
    this._validValue = validValue;
    this._latestValidValueStr = this.displayValue(this._endsWithFive ? validValue * 5 : validValue);
    this._textField.text = this._latestValidValueStr;
    this.updateInvalidState(null);
    this._ignoreListeners = false;
  }
  set value(e) {
    this.setValue(e);
  }
  reset() {
    this.setValue(this._param.initialValue);
  }
  static swapChars(e, t, r) {
    let a = e.split("");
    let s = a[t];
    a[t] = a[r];
    a[r] = s;
    return a.join("");
  }
  onTextChange = __name((...e) => {
    if (this._ignoreListeners) return;
    let t = this.parseDisplayValue(this._textField.text);
    if (Number.isNaN(t)) {
      this.updateInvalidState(this.invalidNumberMessage());
      return;
    }
    let r = t | 0;
    if (r < this._min || r > this._max) {
      this.updateInvalidState(this.rangeValidationMessage());
      return;
    }
    this.updateInvalidState(null);
    this._latestValidValueStr = this._textField.text;
    this.setValidValueAndNotify(this._endsWithFive ? (r / 5) | 0 : r);
  }, "onTextChange");
  parseDisplayValue(e) {
    if (e === "" || (e === "-" && this._min < 0)) return NaN;
    let t = e.charAt(e.length - 1);
    if (this._precision === 0 && this._endsWithFive && t !== "0" && t !== "5") return NaN;
    if (this._param.nonDecimalNotations && (e.indexOf("0b") === 0 || e.indexOf("0x") === 0))
      return e.indexOf("0b") === 0 ? Number.parseInt(e.substring(2), 2) : Number.parseInt(e.substring(2), 16);
    let r = e.replace(",", ".");
    if (this._precision > 0) {
      if (r.endsWith(".")) {
        r = r.substring(0, r.length - 1);
      }
      if (!/^-?([0-9]*[.])?[0-9]+$/.test(r)) return NaN;
      for (let i = 0; i < this._precision; i += 1) {
        let index = r.indexOf(".");
        if (index === -1) {
          r += "0";
        } else {
          r = NumberInputPreset.swapChars(r, index, index + 1);
          if (r.endsWith(".")) {
            r = r.substring(0, r.length - 1);
          }
        }
      }
    } else if (this._precision < 0)
      for (let a = 0; a > this._precision && !(r === "0" || r === "-0" || r === ""); a -= 1)
        if (r.endsWith("0")) r = r.substring(0, r.length - 1);
        else return NaN;
    return this._endsWithFive && !r.endsWith("0") && !r.endsWith("5")
      ? NaN
      : NumberInputPreset.isValidInt(r)
        ? Number(r) | 0
        : NaN;
  }
  static isValidInt(e) {
    return /^-?\d+$/.test(e);
  }
  setValidValueAndNotify(validValue) {
    this._validValue = validValue;
    this._onValueChange?.(validValue);
  }
  captureOriginalInputState() {
    this._originalBorderColor = this._anchorWindow.color;
  }
  updateInvalidState(e) {
    let t = e != null && e.length > 0;
    if (!(this.errorText == null || this.warningDisplay == null)) {
      if (t) {
        this._anchorWindow.color = this._presetWiredStyle.invalidInputBackgroundColor;
        this.errorText.text = e;
        this.warningDisplay.visible = true;
      } else {
        this._anchorWindow.color = this._originalBorderColor;
        this.warningDisplay.visible = false;
      }
    }
  }
  invalidNumberMessage() {
    return this.localizations.getLocalization("wiredfurni.params.number_input.invalid", "Number is invalid");
  }
  rangeValidationMessage() {
    let e = this._min !== -2147483648;
    let t = this._max !== 2147483647;
    return e && t
      ? this.localizations.getLocalizationWithParams(
          "wiredfurni.params.number_input.between",
          "Number needs to be between %min% and %max%",
          "min",
          this.displayValue(this._min),
          "max",
          this.displayValue(this._max),
        )
      : e
        ? this.localizations.getLocalizationWithParams(
            "wiredfurni.params.number_input.min",
            "Number needs to be %min% or higher",
            "min",
            this.displayValue(this._min),
          )
        : t
          ? this.localizations.getLocalizationWithParams(
              "wiredfurni.params.number_input.max",
              "Number needs to be %max% or lower",
              "max",
              this.displayValue(this._max),
            )
          : this.invalidNumberMessage();
  }
  get warningDisplay() {
    return this._anchorWindow.findChildByName("warning_display");
  }
  get errorText() {
    return this._anchorWindow.findChildByName("error_text");
  }
  get value() {
    return this._validValue;
  }
  get number() {
    return Number(this._latestValidValueStr);
  }
  hasStaticWidth() {
    return this._param.width >= 0;
  }
  get staticWidth() {
    if (this._param.width >= 0) return this._param.width + this._fieldMargin;
    throw new Error("Number input with -1 width has no static width");
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    let t = this._param.width >= 0 ? this._param.width + this._fieldMargin : e;
    this._anchorWindow.width = t;
  }
  get window() {
    return this._anchorWindow;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._anchorWindow.dispose();
      this._anchorWindow = null;
      this._param = null;
      this._onValueChange = null;
    }
  }
};
