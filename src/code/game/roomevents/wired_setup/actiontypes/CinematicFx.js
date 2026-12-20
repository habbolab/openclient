var CinematicFx = class extends DefaultActionType {
  static {
    __name(this, "CinematicFx");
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
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.cinematic.viewers";
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._settings = presetManager._r708c91cb1b02fe();
    wiredUIBuilder.addElements(this._settings);
  }
  onEditStart(event) {
    this._settings.load(event);
  }
  readIntParamsFromForm() {
    return this._settings.intParams;
  }
};
