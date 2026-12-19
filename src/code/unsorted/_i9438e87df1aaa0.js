var _i9438e87df1aaa0 = class extends _i71b6d6a0867cf0 {
  static {
    __name(this, "_i9438e87df1aaa0");
  }
  _duration;
  _rc20edaceefa568;
  get code() {
    return ActionTypeCodes._rff57c85a52fd57;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._duration = e.createNamedNumberInput(new NumberInputParam(800, 100, 2e4), this.l("cinematic.duration"));
    let a = [
      FurniTransparencyEasingMode.LINEAR,
      FurniTransparencyEasingMode.EASE_IN,
      FurniTransparencyEasingMode.EASE_OUT,
      FurniTransparencyEasingMode.EASE_IN_OUT,
    ].map((s) => new ExpandableDropdownOption(s, this.l(`cinematic.easing.${s}`)));
    this._rc20edaceefa568 = e.createDropdown(new DropdownParam(this.l("cinematic.movement"), a));
    r.addElements(
      e.createSection(
        this.l("cinematic.movement"),
        e.createSimpleListView(true, [this._rc20edaceefa568, this._duration]),
      ),
    );
  }
  onEditStart(e) {
    this._duration.value = Math.max(100, Math.min(2e4, e.getInt(0)));
    let t = e.getInt(1);
    this._rc20edaceefa568.selectedId =
      t === FurniTransparencyEasingMode.INSTANT ? FurniTransparencyEasingMode.LINEAR : t;
    this.setMergedType(0, e.getBoolean(2) ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE);
  }
  readIntParamsFromForm() {
    return [
      this._duration.value,
      this._rc20edaceefa568.selectedId,
      +(this.getMergedType(0) === WiredInputSourcePicker.USER_SOURCE),
    ];
  }
};
