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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._type = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.override_height.type.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.override_height.type.1}"),
      ],
      this.onChangeType,
    );
    this._height = presetManager.createSliderSection(
      "wiredfurni.params.override_height.height",
      "",
      SliderSection.CONVERTER_ECHO,
      0,
      8e3,
      1,
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.override_height.type}", this._type),
      this._height,
    );
  }
  onEditStart(triggerable) {
    this._height.value = triggerable.getInt(0);
    this._type.selected = triggerable.getBoolean(1) ? 1 : 0;
    this.onChangeType(this._type.selected);
  }
  readIntParamsFromForm() {
    return [this._height.value, this._type.selected];
  }
  onChangeType = __name((selectedType) => {
    this._height.disabled = selectedType === 1;
  }, "onChangeType");
};
