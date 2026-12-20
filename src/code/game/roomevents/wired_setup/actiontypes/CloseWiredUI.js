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
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.wired_ui";
  }
  readIntParamsFromForm() {
    return [Number(this._option.get(0).selected)];
  }
  onEditStart(event) {
    this._option.get(0).selected = event.getInt(0) !== 0;
  }
  buildInputs(e, t, r) {
    this._option = e.createCheckboxGroup([new CheckboxOptionParam("${wiredfurni.params.close_ui.option}")]);
    r.addElements(e.createSection("${wired.ui.window_id}", this._option, SectionParam.COLLAPSED));
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
