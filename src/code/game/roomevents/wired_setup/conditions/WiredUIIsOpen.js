var WiredUIIsOpen = class extends DefaultConditionType {
  static {
    __name(this, "WiredUIIsOpen");
  }
  _option;
  get code() {
    return ConditionCodes._r9a2dd7470b72bd;
  }
  get negativeCode() {
    return ConditionCodes._r7432f685d52897;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.wired_ui";
  }
  readIntParamsFromForm() {
    return [Number(this._option.get(0).selected)];
  }
  onEditStart(event) {
    this._option.get(0).selected = event.getInt(0) !== 0;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._option = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.ui_is_open.option}"),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection("${wired.ui.window_id}", this._option, SectionParam.COLLAPSED),
    );
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
