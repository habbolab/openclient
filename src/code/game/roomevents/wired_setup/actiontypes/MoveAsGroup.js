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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.move_as_group.usage_info}");
    this._offsetXInput = presetManager.createNamedNumberInput(
      new NumberInputParam(0, MoveAsGroup.OFFSET_MIN, MoveAsGroup.OFFSET_MAX),
      "${wiredfurni.params.place_furni.offsets.x}",
    );
    this._offsetYInput = presetManager.createNamedNumberInput(
      new NumberInputParam(0, MoveAsGroup.OFFSET_MIN, MoveAsGroup.OFFSET_MAX),
      "${wiredfurni.params.place_furni.offsets.y}",
    );
    let simpleListView = presetManager.createSimpleListView(true, [this._offsetXInput, this._offsetYInput]);
    wiredUIBuilder.addElements(
      usageInfoSection,
      presetManager.createSection("${wiredfurni.params.place_furni.offsets}", simpleListView),
    );
  }
  onEditStart(triggerable) {
    this._userSourceSelected = triggerable.getBoolean(0);
    this._offsetXInput.value = triggerable.getInt(1);
    this._offsetYInput.value = triggerable.getInt(2);
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._offsetXInput.value, this._offsetYInput.value];
  }
  mergedSelections() {
    return [[1, 0]];
  }
  setMergedType(mergedIndex, mergedType) {
    this._userSourceSelected = mergedType === WiredInputSourcePicker.USER_SOURCE;
  }
  getMergedType(mergedIndex) {
    return this._userSourceSelected ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE;
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.mv.0";
  }
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.target_location";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
