var OverrideHeight = class extends DefaultActionType {
  static {
    __name(this, "OverrideHeight");
  }
  _type = null;
  _height = null;
  get code() {
    return ActionTypeCodes.OVERRIDE_HEIGHT;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._type = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.override_height.type.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.override_height.type.1}"),
      ],
      this.onChangeType,
    );
    this._height = e.createSliderSection(
      "wiredfurni.params.override_height.height",
      "",
      SliderSection.CONVERTER_ECHO,
      0,
      8e3,
      1,
    );
    r.addElements(e.createSection("${wiredfurni.params.override_height.type}", this._type), this._height);
  }
  onEditStart(e) {
    this._height.value = e.getInt(0);
    this._type.selected = e.getBoolean(1) ? 1 : 0;
    this.onChangeType(this._type.selected);
  }
  readIntParamsFromForm() {
    return [this._height.value, this._type.selected];
  }
  onChangeType = __name((e) => {
    this._height.disabled = e === 1;
  }, "onChangeType");
};
