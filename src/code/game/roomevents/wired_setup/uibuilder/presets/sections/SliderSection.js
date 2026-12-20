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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(
    localizationKey,
    parameterName,
    converter,
    minValue = 0,
    maxValue = 1,
    stepSize = 0,
    hasValueInput = true,
    sectionParam = null,
    warningMessage = null,
  ) {
    this._converter = converter;
    this._localizationKey = localizationKey;
    this._parameterName = parameterName;
    this._sliderPreset = this._presetManager.createSliderPreset(minValue, maxValue, stepSize);
    if (hasValueInput && (!sectionParam || sectionParam.headerOptionLeft == null)) {
      this._sliderValueInput = this._presetManager.createNumberInput(
        new NumberInputParam(0, minValue, maxValue, 40, converter.precision, converter.endsWithFive),
      );
      this._sliderValueInput.onValueChange = this.onTextValueChange;
      if (sectionParam == null) {
        sectionParam = new SectionParam();
      }
      sectionParam.headerOptionLeft = this._sliderValueInput;
      sectionParam.titleYOffset = this._presetWiredStyle.namedInputOffset;
    }
    let content = this._sliderPreset;
    if (warningMessage != null) {
      let textParam = new TextParam(TextParam.MODE_MULTILINE);
      textParam.textColor = this._presetWiredStyle.warningTextColor;
      this._warningText = this._presetManager.createText(warningMessage, textParam);
      content = this._presetManager.createSimpleListView(true, [this._sliderPreset, this._warningText]);
    }
    this.initializeSection(
      this._roomEvents.localization.getLocalization(localizationKey, localizationKey),
      content,
      sectionParam,
    );
    if (!hasValueInput) {
      this.updateName();
    }
    this._sliderPreset.addEventListener(FlashEvent.CHANGE, this.onSliderChange);
  }
  onTextValueChange = __name((value) => {
    if (!this._ignoreListeners) {
      this._ignoreListeners = true;
      this._sliderPreset.value = value;
      this._ignoreListeners = false;
    }
  }, "onTextValueChange");
  onSliderChange = __name((event) => {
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
  set warningVisible(visible) {
    if (this._warningText != null) {
      this._warningText.visible = visible;
    }
  }
  get value() {
    return this._sliderPreset.value;
  }
  set value(value) {
    this._ignoreListeners = true;
    this._sliderPreset.value = value;
    if (this._sliderValueInput != null) {
      this._sliderValueInput.value = value;
    }
    this.updateName();
    this._ignoreListeners = false;
  }
  addEventListener(eventType, callback) {
    this._sliderPreset.addEventListener(eventType, callback);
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
