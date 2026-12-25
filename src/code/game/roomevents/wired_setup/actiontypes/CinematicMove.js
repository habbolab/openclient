var CinematicMove = class extends CinematicFollow {
  static {
    __name(this, "CinematicMove");
  }
  _duration;
  _movementEasingDropdown;
  get code() {
    return ActionTypeCodes.CINEMATIC_MOVE;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._duration = presetManager.createNamedNumberInput(
      new NumberInputParam(800, 100, 2e4),
      this.l("cinematic.duration"),
    );
    let easingOptions = [
      FurniTransparencyEasingMode.LINEAR,
      FurniTransparencyEasingMode.EASE_IN,
      FurniTransparencyEasingMode.EASE_OUT,
      FurniTransparencyEasingMode.EASE_IN_OUT,
    ].map((easingMode) => new ExpandableDropdownOption(easingMode, this.l(`cinematic.easing.${easingMode}`)));
    this._movementEasingDropdown = presetManager.createDropdown(
      new DropdownParam(this.l("cinematic.movement"), easingOptions),
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(
        this.l("cinematic.movement"),
        presetManager.createSimpleListView(true, [this._movementEasingDropdown, this._duration]),
      ),
    );
  }
  onEditStart(event) {
    this._duration.value = Math.max(100, Math.min(2e4, event.getInt(0)));
    let int = event.getInt(1);
    this._movementEasingDropdown.selectedId =
      int === FurniTransparencyEasingMode.INSTANT ? FurniTransparencyEasingMode.LINEAR : int;
    this.setMergedType(
      0,
      event.getBoolean(2) ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE,
    );
  }
  readIntParamsFromForm() {
    return [
      this._duration.value,
      this._movementEasingDropdown.selectedId,
      +(this.getMergedType(0) === WiredInputSourcePicker.USER_SOURCE),
    ];
  }
};
