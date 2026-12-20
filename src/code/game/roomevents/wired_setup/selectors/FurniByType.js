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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._stateCheckbox = presetManager.createCheckboxGroup([new CheckboxOptionParam(this.l("state_match"), 0)]);
    let section = presetManager.createSection(this.l("select_options"), this._stateCheckbox);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._stateCheckbox.get(0).selected = triggerable.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [this._stateCheckbox.get(0).selected ? 1 : 0];
  }
};
