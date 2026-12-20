var SetSandboxUserEffect = class extends DefaultActionType {
  static {
    __name(this, "SetSandboxUserEffect");
  }
  _effectId;
  get code() {
    return ActionTypeCodes._r0cf336a04d1fd9;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._effectId = presetManager.createNumberInput(new NumberInputParam(0, 0, 2147483647));
    wiredUIBuilder.addElements(
      presetManager.createUsageInfoSection("${wiredfurni.params.user_effect.sandbox_usage_info}"),
      presetManager.createSection("${wiredfurni.params.give_effect.id}", this._effectId),
    );
  }
  onEditStart(event) {
    this._effectId.value = event.getInt(0);
  }
  readIntParamsFromForm() {
    return [this._effectId.value];
  }
};
