var RemoteSelector = class extends DefaultSelectorType {
  static {
    __name(this, "RemoteSelector");
  }
  previewBubbleWidth = null;
  _remoteFilterGroup = null;
  _valueInput = null;
  get code() {
    return SelectorCodes.REMOTE_SELECTOR;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this.previewBubbleWidth = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("remote_selection.type.0")),
      new RadioButtonParam(1, this.l("remote_selection.type.1")),
    ]);
    let section = presetManager.createSection(this.l("remote_selection.type"), this.previewBubbleWidth);
    this._valueInput = presetManager.createNumberInput(new NumberInputParam(0, 0, 2147483647, 40, 0, false));
    this._remoteFilterGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("remote_selection.filter.0")),
      new RadioButtonParam(1, this.l("remote_selection.filter.1"), this._valueInput),
    ]);
    let filterSection = presetManager.createSection(this.l("remote_selection.filter"), this._remoteFilterGroup);
    wiredUIBuilder.addElements(section, filterSection);
  }
  onEditStart(triggerable) {
    this.previewBubbleWidth.selected = triggerable.intParams[0];
    let filterValue = triggerable.intParams[1];
    this._remoteFilterGroup.selected = filterValue > 0 ? 1 : 0;
    this._valueInput.value = filterValue;
  }
  readIntParamsFromForm() {
    let filterValue = this._remoteFilterGroup.selected === 1 ? this._valueInput.value : 0;
    return [this.previewBubbleWidth.selected, filterValue];
  }
};
