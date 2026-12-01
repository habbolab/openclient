var InputSourceQuantity = class extends DefaultConditionType {
  static {
    __name(this, "InputSourceQuantity");
  }
  _amountSlider = null;
  _comparisonGroup = null;
  _userSourceSelected = false;
  get code() {
    return ConditionCodes.INPUT_SOURCE_QUANTITY;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._comparisonGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("comparison.0")),
      new RadioButtonParam(1, this.l("comparison.1")),
      new RadioButtonParam(2, this.l("comparison.2")),
    ]);
    let a = e.createSection(this.l("comparison_selection"), this._comparisonGroup);
    this._amountSlider = e.createSliderSection("wiredfurni.params.setamount2", "", new SliderValueInteger(), 0, 100, 1);
    r.addElements(a, this._amountSlider);
  }
  onEditStart(e) {
    this._userSourceSelected = e.getBoolean(0);
    this._amountSlider.value = e.intParams[1];
    this._comparisonGroup.selected = e.intParams[2];
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._amountSlider.value, this._comparisonGroup.selected];
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._userSourceSelected = t === WiredInputSourcePicker.USER_SOURCE;
  }
  getMergedType(e) {
    return this._userSourceSelected ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
