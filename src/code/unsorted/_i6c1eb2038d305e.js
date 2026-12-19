var _i6c1eb2038d305e = class extends DefaultActionType {
  static {
    __name(this, "_i6c1eb2038d305e");
  }
  _settings;
  get code() {
    return ActionTypeCodes._r2c64fdcca2b9b0;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  advancedAlwaysVisible() {
    return true;
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.cinematic.viewers";
  }
  buildInputs(e, t, r) {
    this._settings = e._r708c91cb1b02fe();
    r.addElements(this._settings);
  }
  onEditStart(e) {
    this._settings.load(e);
  }
  readIntParamsFromForm() {
    return this._settings.intParams;
  }
};
