var FurniByType = class extends DefaultSelectorType {
  static {
    __name(this, "FurniByType");
  }
  _stateCheckbox = null;
  get code() {
    return SelectorCodes.FURNI_BY_TYPE;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._stateCheckbox = e.createCheckboxGroup([new CheckboxOptionParam(this.l("state_match"), 0)]);
    let a = e.createSection(this.l("select_options"), this._stateCheckbox);
    r.addElements(a);
  }
  onEditStart(e) {
    this._stateCheckbox.get(0).selected = e.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [this._stateCheckbox.get(0).selected ? 1 : 0];
  }
};
