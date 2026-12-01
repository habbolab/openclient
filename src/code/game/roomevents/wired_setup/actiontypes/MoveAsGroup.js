var MoveAsGroup = class MoveAsGroup extends DefaultActionType {
  static {
    __name(this, "MoveAsGroup");
  }
  static OFFSET_MIN = -64;
  static OFFSET_MAX = 64;
  _userSourceSelected = true;
  _offsetXInput = null;
  _offsetYInput = null;
  get code() {
    return ActionTypeCodes.MOVE_AS_GROUP;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.move_as_group.usage_info}");
    this._offsetXInput = e.createNamedNumberInput(
      new NumberInputParam(0, MoveAsGroup.OFFSET_MIN, MoveAsGroup.OFFSET_MAX),
      "${wiredfurni.params.place_furni.offsets.x}",
    );
    this._offsetYInput = e.createNamedNumberInput(
      new NumberInputParam(0, MoveAsGroup.OFFSET_MIN, MoveAsGroup.OFFSET_MAX),
      "${wiredfurni.params.place_furni.offsets.y}",
    );
    let s = e.createSimpleListView(true, [this._offsetXInput, this._offsetYInput]);
    r.addElements(a, e.createSection("${wiredfurni.params.place_furni.offsets}", s));
  }
  onEditStart(e) {
    this._userSourceSelected = e.getBoolean(0);
    this._offsetXInput.value = e.getInt(1);
    this._offsetYInput.value = e.getInt(2);
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._offsetXInput.value, this._offsetYInput.value];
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
