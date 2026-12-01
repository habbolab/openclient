var SliderSection = class extends AbstractSectionPreset {
  static {
    __name(this, "SliderSection");
  }
  static CONVERTER_ECHO = new SliderValueInteger();
  static CONVERTER_PULSES = new SliderValuePulses();
  _sliderPreset;
  _warningText = null;
  _converter;
  _localizationKey = "";
  _parameterName = "";
  _sliderValueInput = null;
  _ignoreListeners = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a = 0, s = 1, o = 0, d = true, c = null, f = null) {
    this._converter = r;
    this._localizationKey = e;
    this._parameterName = t;
    this._sliderPreset = this._presetManager.createSliderPreset(a, s, o);
    if (d && (!c || c.headerOptionLeft == null)) {
      this._sliderValueInput = this._presetManager.createNumberInput(
        new NumberInputParam(0, a, s, 40, r.precision, r.endsWithFive),
      );
      this._sliderValueInput.onValueChange = this.onTextValueChange;
      if (c == null) {
        c = new SectionParam();
      }
      c.headerOptionLeft = this._sliderValueInput;
      c.titleYOffset = this._presetWiredStyle.namedInputOffset;
    }
    let l = this._sliderPreset;
    if (f != null) {
      let b = new TextParam(TextParam.MODE_MULTILINE);
      b.textColor = this._presetWiredStyle.warningTextColor;
      this._warningText = this._presetManager.createText(f, b);
      l = this._presetManager.createSimpleListView(true, [this._sliderPreset, this._warningText]);
    }
    this.initializeSection(this._roomEvents.localization.getLocalization(e, e), l, c);
    if (!d) {
      this.updateName();
    }
    this._sliderPreset.addEventListener(FlashEvent.CHANGE, this.onSliderChange);
  }
  onTextValueChange = __name((e) => {
    if (!this._ignoreListeners) {
      this._ignoreListeners = true;
      this._sliderPreset.value = e;
      this._ignoreListeners = false;
    }
  }, "onTextValueChange");
  onSliderChange = __name((e) => {
    if (!this._ignoreListeners) {
      if (this._sliderValueInput != null) {
        this._ignoreListeners = true;
        this._sliderValueInput.value = this._sliderPreset.value;
        this._ignoreListeners = false;
      } else {
        this.updateName();
      }
    }
  }, "onSliderChange");
  updateName() {
    this.sectionTitle = this.localizations.getLocalizationWithParams(
      this._localizationKey,
      "",
      this._parameterName,
      this._converter.toString(this.value),
    );
  }
  set warningVisible(e) {
    if (this._warningText != null) {
      this._warningText.visible = e;
    }
  }
  get value() {
    return this._sliderPreset.value;
  }
  set value(e) {
    this._ignoreListeners = true;
    this._sliderPreset.value = e;
    if (this._sliderValueInput != null) {
      this._sliderValueInput.value = e;
    }
    this.updateName();
    this._ignoreListeners = false;
  }
  addEventListener(e, t) {
    this._sliderPreset.addEventListener(e, t);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._sliderPreset = null;
      this._warningText = null;
      this._converter = null;
      this._sliderValueInput = null;
    }
  }
};
