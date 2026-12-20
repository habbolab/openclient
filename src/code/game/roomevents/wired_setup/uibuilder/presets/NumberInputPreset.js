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
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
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
  setValidation(min, max, precision, endsWithFive) {
    min |= 0;
    max |= 0;
    precision |= 0;
    this._endsWithFive = !!endsWithFive;
    this._min = (endsWithFive ? min * 5 : min) | 0;
    this._max = (endsWithFive ? max * 5 : max) | 0;
    this._precision = precision;
    this._textField.restrict = `0123456789${min < 0 ? "\\-" : ""}${precision > 0 ? ",." : ""}${this._param.nonDecimalNotations ? "xba-fA-F" : ""}`;
  }
  displayValue(value) {
    let displayText = value.toString();
    if (this._precision > 0) {
      for (; displayText.length < this._precision + 1;) displayText = `0${displayText}`;
      for (
        displayText = `${displayText.substring(0, displayText.length - this._precision)}.${displayText.substring(displayText.length - this._precision)}`;
        displayText.endsWith("0");
      )
        displayText = displayText.substring(0, displayText.length - 1);
      if (displayText.endsWith(".")) {
        displayText = displayText.substring(0, displayText.length - 1);
      }
    }
    if (this._precision < 0) for (let i = 0; i > this._precision; i -= 1) displayText += "0";
    return displayText;
  }
  setValue(validValue) {
    this._ignoreListeners = true;
    this._validValue = validValue;
    this._latestValidValueStr = this.displayValue(this._endsWithFive ? validValue * 5 : validValue);
    this._textField.text = this._latestValidValueStr;
    this.updateInvalidState(null);
    this._ignoreListeners = false;
  }
  set value(value) {
    this.setValue(value);
  }
  reset() {
    this.setValue(this._param.initialValue);
  }
  static swapChars(text, indexA, indexB) {
    let chars = text.split("");
    let swapped = chars[indexA];
    chars[indexA] = chars[indexB];
    chars[indexB] = swapped;
    return chars.join("");
  }
  onTextChange = __name((...args) => {
    if (this._ignoreListeners) return;
    let parsedValue = this.parseDisplayValue(this._textField.text);
    if (Number.isNaN(parsedValue)) {
      this.updateInvalidState(this.invalidNumberMessage());
      return;
    }
    let intValue = parsedValue | 0;
    if (intValue < this._min || intValue > this._max) {
      this.updateInvalidState(this.rangeValidationMessage());
      return;
    }
    this.updateInvalidState(null);
    this._latestValidValueStr = this._textField.text;
    this.setValidValueAndNotify(this._endsWithFive ? (intValue / 5) | 0 : intValue);
  }, "onTextChange");
  parseDisplayValue(text) {
    if (text === "" || (text === "-" && this._min < 0)) return NaN;
    let lastChar = text.charAt(text.length - 1);
    if (this._precision === 0 && this._endsWithFive && lastChar !== "0" && lastChar !== "5") return NaN;
    if (this._param.nonDecimalNotations && (text.indexOf("0b") === 0 || text.indexOf("0x") === 0))
      return text.indexOf("0b") === 0 ? Number.parseInt(text.substring(2), 2) : Number.parseInt(text.substring(2), 16);
    let normalized = text.replace(",", ".");
    if (this._precision > 0) {
      if (normalized.endsWith(".")) {
        normalized = normalized.substring(0, normalized.length - 1);
      }
      if (!/^-?([0-9]*[.])?[0-9]+$/.test(normalized)) return NaN;
      for (let i = 0; i < this._precision; i += 1) {
        let index = normalized.indexOf(".");
        if (index === -1) {
          normalized += "0";
        } else {
          normalized = NumberInputPreset.swapChars(normalized, index, index + 1);
          if (normalized.endsWith(".")) {
            normalized = normalized.substring(0, normalized.length - 1);
          }
        }
      }
    } else if (this._precision < 0)
      for (
        let digitIndex = 0;
        digitIndex > this._precision && !(normalized === "0" || normalized === "-0" || normalized === "");
        digitIndex -= 1
      )
        if (normalized.endsWith("0")) normalized = normalized.substring(0, normalized.length - 1);
        else return NaN;
    return this._endsWithFive && !normalized.endsWith("0") && !normalized.endsWith("5")
      ? NaN
      : NumberInputPreset.isValidInt(normalized)
        ? Number(normalized) | 0
        : NaN;
  }
  static isValidInt(text) {
    return /^-?\d+$/.test(text);
  }
  setValidValueAndNotify(validValue) {
    this._validValue = validValue;
    this._onValueChange?.(validValue);
  }
  captureOriginalInputState() {
    this._originalBorderColor = this._anchorWindow.color;
  }
  updateInvalidState(message) {
    let hasMessage = message != null && message.length > 0;
    if (!(this.errorText == null || this.warningDisplay == null)) {
      if (hasMessage) {
        this._anchorWindow.color = this._presetWiredStyle.invalidInputBackgroundColor;
        this.errorText.text = message;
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
    let hasMin = this._min !== -2147483648;
    let hasMax = this._max !== 2147483647;
    return hasMin && hasMax
      ? this.localizations.getLocalizationWithParams(
          "wiredfurni.params.number_input.between",
          "Number needs to be between %min% and %max%",
          "min",
          this.displayValue(this._min),
          "max",
          this.displayValue(this._max),
        )
      : hasMin
        ? this.localizations.getLocalizationWithParams(
            "wiredfurni.params.number_input.min",
            "Number needs to be %min% or higher",
            "min",
            this.displayValue(this._min),
          )
        : hasMax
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
  resizeToWidth(width) {
    super.resizeToWidth(width);
    let newWidth = this._param.width >= 0 ? this._param.width + this._fieldMargin : width;
    this._anchorWindow.width = newWidth;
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
