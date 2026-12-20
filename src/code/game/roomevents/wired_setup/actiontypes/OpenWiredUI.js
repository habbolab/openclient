var OpenWiredUI = class extends DefaultActionType {
  static {
    __name(this, "OpenWiredUI");
  }
  _option;
  get code() {
    return ActionTypeCodes._r914d7b20154eb6;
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
    this._option = presetManager.createCheckboxGroup([new CheckboxOptionParam("${wiredfurni.params.open_ui.option}")]);
    wiredUIBuilder.addElements(
      presetManager.createSection("${wired.ui.replacement}", this._option, SectionParam.DEFAULT),
    );
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
