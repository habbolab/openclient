var EndCinematic = class extends DefaultActionType {
  static {
    __name(this, "EndCinematic");
  }
  _duration;
  _stopEffectsOption;
  get code() {
    return ActionTypeCodes.END_CINEMATIC;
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
    this._duration = presetManager.createNamedNumberInput(
      new NumberInputParam(800, 0, 2e4),
      this.l("cinematic.zoom_back_duration"),
    );
    this._stopEffectsOption = presetManager.createCheckboxOption(
      new CheckboxOptionParam(this.l("cinematic.stop_effects")),
      true,
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(
        this.l("cinematic.camera"),
        presetManager.createSimpleListView(true, [this._duration, this._stopEffectsOption]),
      ),
    );
  }
  onEditStart(event) {
    this._duration.value = event.getInt(0);
    this._stopEffectsOption.selected = event.getBoolean(1);
  }
  readIntParamsFromForm() {
    return [this._duration.value, Number(this._stopEffectsOption.selected)];
  }
};
