var CloseWiredUI = class extends DefaultActionType {
  static {
    __name(this, "CloseWiredUI");
  }
  _option;
  get code() {
    return ActionTypeCodes._r71b2b785c78581;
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
    this._option = presetManager.createCheckboxGroup([new CheckboxOptionParam("${wiredfurni.params.close_ui.option}")]);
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
