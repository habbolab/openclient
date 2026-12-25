var MoveTowards = class extends DefaultActionType {
  static {
    __name(this, "MoveTowards");
  }
  _userSourceSelected = true;
  _tilesDistance;
  get code() {
    return ActionTypeCodes.MOVE_TOWARDS;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    wiredUIBuilder.addElements(presetManager.createUsageInfoSection("${wiredfurni.params.move_towards.usage_info}"));
    this._tilesDistance = presetManager.createNamedNumberInput(
      new NumberInputParam(1, 1, 100),
      "${wiredfurni.params.move_towards.tiles}",
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(
        "${wiredfurni.params.move_towards.distance}",
        this._tilesDistance,
        SectionParam.COLLAPSED,
      ),
    );
  }
  onEditStart(event) {
    this._userSourceSelected = event.getBoolean(0);
    this._tilesDistance.value = event.getInt(1);
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._tilesDistance.value];
  }
  mergedSelections() {
    return [[1, 0]];
  }
  setMergedType(selectionIndex, mergedType) {
    this._userSourceSelected = mergedType === WiredInputSourcePicker.USER_SOURCE;
  }
  getMergedType(selectionIndex) {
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
