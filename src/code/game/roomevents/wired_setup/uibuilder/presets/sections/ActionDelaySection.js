var ActionDelaySection = class ActionDelaySection extends AbstractSectionPreset {
  static {
    __name(this, "ActionDelaySection");
  }
  static MODE_STANDARD = 0;
  static MODE_PRECISE = 1;
  static STANDARD_MIN = 0;
  static STANDARD_MAX = 120;
  static PRECISE_MIN = 0;
  static PRECISE_MAX = 1200;
  static CONVERTER_PULSES = new SliderValuePulses();
  static CONVERTER_PRECISE_DELAY = new SliderValueSecondsTwentieth();
  _mode;
  _standardSlider;
  _preciseSlider;
  _delayInput;
  _content;
  _ignoreListeners = false;
  setupPreset() {
    let sectionClass = ActionDelaySection;
    this._mode = this._presetManager.createMiniIconDropdownPreset(
      new DropdownParam(
        "",
        [
          new ExpandableDropdownOption(sectionClass.MODE_STANDARD, this.l("delay.mode.standard")),
          new ExpandableDropdownOption(sectionClass.MODE_PRECISE, this.l("delay.mode.precise")),
        ],
        this.onModeChange,
        "",
        90,
      ),
      "delay_standard",
      "",
    );
    this._standardSlider = this._presetManager.createSliderPreset(
      sectionClass.STANDARD_MIN,
      sectionClass.STANDARD_MAX,
      1,
    );
    this._preciseSlider = this._presetManager.createSliderPreset(sectionClass.PRECISE_MIN, sectionClass.PRECISE_MAX, 1);
    this._delayInput = this._presetManager.createNumberInput(
      new NumberInputParam(
        sectionClass.STANDARD_MIN,
        sectionClass.STANDARD_MIN,
        sectionClass.STANDARD_MAX,
        40,
        sectionClass.CONVERTER_PULSES.precision,
        sectionClass.CONVERTER_PULSES.endsWithFive,
      ),
    );
    this._delayInput.onValueChange = this.onTextValueChange;
    this._standardSlider.value = sectionClass.STANDARD_MIN;
    this._preciseSlider.value = sectionClass.PRECISE_MIN;
    this._standardSlider.addEventListener(FlashEvent.CHANGE, this.onDelayChange);
    this._preciseSlider.addEventListener(FlashEvent.CHANGE, this.onDelayChange);
    this._content = this._presetManager.createSimpleListView(true, [this._standardSlider, this._preciseSlider]);
    let sectionParam = new SectionParam();
    sectionParam.headerOptionLeft = this._delayInput;
    sectionParam.titleYOffset = this._presetWiredStyle.namedInputOffset;
    sectionParam.addHeaderOption(this._mode);
    this.initializeSection(this.l("delay.seconds"), this._content, sectionParam);
    this._mode.selectedId = sectionClass.MODE_STANDARD;
    this.updateModeVisibility();
  }
  get encodedDelay() {
    return (
      (this._mode.selectedId === ActionDelaySection.MODE_PRECISE
        ? -(this._preciseSlider.value * 50)
        : this._standardSlider.value) | 0
    );
  }
  set encodedDelay(encodedDelay) {
    encodedDelay |= 0;
    let ignoreListeners = this._ignoreListeners;
    this._ignoreListeners = true;
    this._standardSlider.value = ActionDelaySection.STANDARD_MIN;
    this._preciseSlider.value = ActionDelaySection.PRECISE_MIN;
    if (encodedDelay < 0) {
      this._mode.selectedId = ActionDelaySection.MODE_PRECISE;
      this._preciseSlider.value = Math.abs(encodedDelay) / 50;
    } else {
      this._mode.selectedId = ActionDelaySection.MODE_STANDARD;
      this._standardSlider.value = encodedDelay;
    }
    this.updateModeVisibility();
    this._ignoreListeners = ignoreListeners;
  }
  onModeChange = __name((...args) => {
    this.updateModeVisibility();
  }, "onModeChange");
  onTextValueChange = __name((value) => {
    if (!this._ignoreListeners) {
      this._ignoreListeners = true;
      this.activeDelay.value = value | 0;
      this._ignoreListeners = false;
    }
  }, "onTextValueChange");
  onDelayChange = __name((...args) => {
    if (!this._ignoreListeners) {
      this._ignoreListeners = true;
      this._delayInput.value = this.activeDelay.value;
      this._ignoreListeners = false;
    }
  }, "onDelayChange");
  get activeDelay() {
    return this._mode.selectedId === ActionDelaySection.MODE_PRECISE ? this._preciseSlider : this._standardSlider;
  }
  updateModeVisibility() {
    let sectionClass = ActionDelaySection;
    let isPrecise = this._mode.selectedId === sectionClass.MODE_PRECISE;
    let converter = isPrecise ? sectionClass.CONVERTER_PRECISE_DELAY : sectionClass.CONVERTER_PULSES;
    let ignoreListeners = this._ignoreListeners;
    this._ignoreListeners = true;
    this._delayInput.setValidation(
      isPrecise ? sectionClass.PRECISE_MIN : sectionClass.STANDARD_MIN,
      isPrecise ? sectionClass.PRECISE_MAX : sectionClass.STANDARD_MAX,
      converter.precision,
      converter.endsWithFive,
    );
    this._delayInput.value = this.activeDelay.value;
    this._ignoreListeners = ignoreListeners;
    this._mode.assetName = isPrecise ? "delay_precise" : "delay_standard";
    this._standardSlider.visible = !isPrecise;
    this._preciseSlider.visible = isPrecise;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._mode = null;
      this._standardSlider = null;
      this._preciseSlider = null;
      this._delayInput = null;
      this._content = null;
    }
  }
};
