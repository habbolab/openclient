var EndCinematic = class extends DefaultActionType {
  static {
    __name(this, "EndCinematic");
  }
  _duration;
  _r977fd1cf0ba888;
  get code() {
    return ActionTypeCodes._r5db3406a805ffb;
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
    this._duration = e.createNamedNumberInput(
      new NumberInputParam(800, 0, 2e4),
      this.l("cinematic.zoom_back_duration"),
    );
    this._r977fd1cf0ba888 = e.createCheckboxOption(new CheckboxOptionParam(this.l("cinematic.stop_effects")), true);
    r.addElements(
      e.createSection(
        this.l("cinematic.camera"),
        e.createSimpleListView(true, [this._duration, this._r977fd1cf0ba888]),
      ),
    );
  }
  onEditStart(event) {
    this._duration.value = event.getInt(0);
    this._r977fd1cf0ba888.selected = event.getBoolean(1);
  }
  readIntParamsFromForm() {
    return [this._duration.value, Number(this._r977fd1cf0ba888.selected)];
  }
};
