var CinematicZoom = class extends DefaultActionType {
  static {
    __name(this, "CinematicZoom");
  }
  _duration;
  _zoom;
  get code() {
    return ActionTypeCodes._r380b776b761572;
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
      this.l("cinematic.duration"),
    );
    this._zoom = presetManager.createNamedNumberInput(
      new NumberInputParam(200, 50, 1600, 45, 2),
      this.l("cinematic.zoom"),
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(
        this.l("cinematic.camera"),
        presetManager.createSimpleListView(true, [this._duration, this._zoom]),
      ),
    );
  }
  onEditStart(event) {
    this._duration.value = event.getInt(0);
    this._zoom.value = event.getInt(1);
  }
  readIntParamsFromForm() {
    return [this._duration.value, this._zoom.value];
  }
};
