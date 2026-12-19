var _i6e05925db5aa00 = class extends DefaultActionType {
  static {
    __name(this, "_i6e05925db5aa00");
  }
  _userSourceSelected = true;
  _r788385bc871e44;
  get code() {
    return ActionTypeCodes._r3f397d5447e45b;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    r.addElements(e.createUsageInfoSection("${wiredfurni.params.move_towards.usage_info}"));
    this._r788385bc871e44 = e.createNamedNumberInput(
      new NumberInputParam(1, 1, 100),
      "${wiredfurni.params.move_towards.tiles}",
    );
    r.addElements(
      e.createSection("${wiredfurni.params.move_towards.distance}", this._r788385bc871e44, SectionParam.COLLAPSED),
    );
  }
  onEditStart(e) {
    this._userSourceSelected = e.getBoolean(0);
    this._r788385bc871e44.value = e.getInt(1);
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._r788385bc871e44.value];
  }
  mergedSelections() {
    return [[1, 0]];
  }
  setMergedType(e, t) {
    this._userSourceSelected = t === WiredInputSourcePicker.USER_SOURCE;
  }
  getMergedType(e) {
    return this._userSourceSelected ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE;
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.mv.0";
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.target_location";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
