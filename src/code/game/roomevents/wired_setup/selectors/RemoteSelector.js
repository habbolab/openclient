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
  buildInputs(e, t, r) {
    this.previewBubbleWidth = e.createRadioGroup([
      new RadioButtonParam(0, this.l("remote_selection.type.0")),
      new RadioButtonParam(1, this.l("remote_selection.type.1")),
    ]);
    let a = e.createSection(this.l("remote_selection.type"), this.previewBubbleWidth);
    this._valueInput = e.createNumberInput(new NumberInputParam(0, 0, 2147483647, 40, 0, false));
    this._remoteFilterGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("remote_selection.filter.0")),
      new RadioButtonParam(1, this.l("remote_selection.filter.1"), this._valueInput),
    ]);
    let s = e.createSection(this.l("remote_selection.filter"), this._remoteFilterGroup);
    r.addElements(a, s);
  }
  onEditStart(e) {
    this.previewBubbleWidth.selected = e.intParams[0];
    let t = e.intParams[1];
    this._remoteFilterGroup.selected = t > 0 ? 1 : 0;
    this._valueInput.value = t;
  }
  readIntParamsFromForm() {
    let e = this._remoteFilterGroup.selected === 1 ? this._valueInput.value : 0;
    return [this.previewBubbleWidth.selected, e];
  }
};
