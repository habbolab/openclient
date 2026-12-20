var CinematicShake = class extends DefaultActionType {
  static {
    __name(this, "CinematicShake");
  }
  _duration;
  _strength;
  get code() {
    return ActionTypeCodes._r8725410074f2ea;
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
    this._duration = e.createNamedNumberInput(new NumberInputParam(1e3, 0, 6e4), this.l("cinematic.duration"));
    this._strength = e.createNamedNumberInput(new NumberInputParam(8, 1, 20), this.l("cinematic.shake_strength"));
    r.addElements(
      e.createSection(this.l("cinematic.shake"), e.createSimpleListView(true, [this._duration, this._strength])),
    );
  }
  onEditStart(event) {
    this._duration.value = event.getInt(0);
    this._strength.value = Math.max(1, Math.min(20, event.getInt(1)));
  }
  readIntParamsFromForm() {
    return [this._duration.value, this._strength.value];
  }
};
