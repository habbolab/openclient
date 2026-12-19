var _i11e417e4bbc101 = class extends DefaultActionType {
  static {
    __name(this, "_i11e417e4bbc101");
  }
  _effectId;
  get code() {
    return ActionTypeCodes._r0cf336a04d1fd9;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._effectId = e.createNumberInput(new NumberInputParam(0, 0, 2147483647));
    r.addElements(
      e.createUsageInfoSection("${wiredfurni.params.user_effect.sandbox_usage_info}"),
      e.createSection("${wiredfurni.params.give_effect.id}", this._effectId),
    );
  }
  onEditStart(e) {
    this._effectId.value = e.getInt(0);
  }
  readIntParamsFromForm() {
    return [this._effectId.value];
  }
};
