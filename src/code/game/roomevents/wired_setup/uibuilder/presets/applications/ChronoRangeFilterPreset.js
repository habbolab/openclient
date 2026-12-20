var ChronoRangeFilterPreset = class ChronoRangeFilterPreset extends WiredUIPreset {
  static {
    __name(this, "ChronoRangeFilterPreset");
  }
  static MODE_SKIP = 0;
  static MODE_EXACT = 1;
  static MODE_RANGE = 2;
  _radioGroup;
  _exactInput;
  _rangeMinInput;
  _rangeMaxInput;
  _defaultValue = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, defaultValue, s, o, d) {
    this._defaultValue = defaultValue;
    this._exactInput = this._presetManager.createNumberInput(new NumberInputParam(defaultValue, s, o, d));
    this._rangeMinInput = this._presetManager.createNumberInput(new NumberInputParam(defaultValue, s, o, d));
    this._rangeMaxInput = this._presetManager.createNumberInput(new NumberInputParam(defaultValue, s, o, d));
    let text = this._presetManager.createText("-", new TextParam(TextParam.MODE_STRETCH));
    let simpleListView = this._presetManager.createSimpleListView(
      false,
      [this._rangeMinInput, text, this._rangeMaxInput],
      true,
    );
    let l = [
      new RadioButtonParam(ChronoRangeFilterPreset.MODE_SKIP, e),
      new RadioButtonParam(ChronoRangeFilterPreset.MODE_EXACT, t, this._exactInput),
      new RadioButtonParam(ChronoRangeFilterPreset.MODE_RANGE, r, simpleListView),
    ];
    this._radioGroup = this._presetManager.createRadioGroup(l);
    this._radioGroup.selected = ChronoRangeFilterPreset.MODE_SKIP;
  }
  applyFilter(chronoFieldRangeFilter) {
    if (!chronoFieldRangeFilter.useFilter) {
      this._radioGroup.selected = ChronoRangeFilterPreset.MODE_SKIP;
      this._exactInput.value = this._defaultValue;
      this._rangeMinInput.value = this._defaultValue;
      this._rangeMaxInput.value = this._defaultValue;
      return;
    }
    if (chronoFieldRangeFilter.min === chronoFieldRangeFilter.max) {
      this._radioGroup.selected = ChronoRangeFilterPreset.MODE_EXACT;
      this._exactInput.value = chronoFieldRangeFilter.min;
      this._rangeMinInput.value = this._defaultValue;
      this._rangeMaxInput.value = this._defaultValue;
      return;
    }
    this._radioGroup.selected = ChronoRangeFilterPreset.MODE_RANGE;
    this._rangeMinInput.value = chronoFieldRangeFilter.min;
    this._rangeMaxInput.value = chronoFieldRangeFilter.max;
    this._exactInput.value = this._defaultValue;
  }
  getFilter(e) {
    return this._radioGroup.selected === ChronoRangeFilterPreset.MODE_SKIP
      ? new ChronoFieldRangeFilter(e, false, this._defaultValue, this._defaultValue, this._defaultValue)
      : this._radioGroup.selected === ChronoRangeFilterPreset.MODE_EXACT
        ? new ChronoFieldRangeFilter(e, true, this._exactInput.value, this._exactInput.value, this._defaultValue)
        : new ChronoFieldRangeFilter(e, true, this._rangeMinInput.value, this._rangeMaxInput.value, this._defaultValue);
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._radioGroup.resizeToWidth(e);
  }
  get window() {
    return this._radioGroup.window;
  }
  get childPresets() {
    return [this._radioGroup];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._radioGroup = null;
      this._exactInput = null;
      this._rangeMinInput = null;
      this._rangeMaxInput = null;
    }
  }
};
