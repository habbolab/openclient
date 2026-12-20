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
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(skipLabel, exactLabel, rangeLabel, defaultValue, min, max, width) {
    this._defaultValue = defaultValue;
    this._exactInput = this._presetManager.createNumberInput(new NumberInputParam(defaultValue, min, max, width));
    this._rangeMinInput = this._presetManager.createNumberInput(new NumberInputParam(defaultValue, min, max, width));
    this._rangeMaxInput = this._presetManager.createNumberInput(new NumberInputParam(defaultValue, min, max, width));
    let text = this._presetManager.createText("-", new TextParam(TextParam.MODE_STRETCH));
    let simpleListView = this._presetManager.createSimpleListView(
      false,
      [this._rangeMinInput, text, this._rangeMaxInput],
      true,
    );
    let radioOptions = [
      new RadioButtonParam(ChronoRangeFilterPreset.MODE_SKIP, skipLabel),
      new RadioButtonParam(ChronoRangeFilterPreset.MODE_EXACT, exactLabel, this._exactInput),
      new RadioButtonParam(ChronoRangeFilterPreset.MODE_RANGE, rangeLabel, simpleListView),
    ];
    this._radioGroup = this._presetManager.createRadioGroup(radioOptions);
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
  getFilter(name) {
    return this._radioGroup.selected === ChronoRangeFilterPreset.MODE_SKIP
      ? new ChronoFieldRangeFilter(name, false, this._defaultValue, this._defaultValue, this._defaultValue)
      : this._radioGroup.selected === ChronoRangeFilterPreset.MODE_EXACT
        ? new ChronoFieldRangeFilter(name, true, this._exactInput.value, this._exactInput.value, this._defaultValue)
        : new ChronoFieldRangeFilter(
            name,
            true,
            this._rangeMinInput.value,
            this._rangeMaxInput.value,
            this._defaultValue,
          );
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._radioGroup.resizeToWidth(width);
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
