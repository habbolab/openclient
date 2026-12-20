var MoveTowards = class extends DefaultActionType {
  static {
    __name(this, "MoveTowards");
  }
  _userSourceSelected = true;
  _r788385bc871e44;
  get code() {
    return ActionTypeCodes._r3f397d5447e45b;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    wiredUIBuilder.addElements(presetManager.createUsageInfoSection("${wiredfurni.params.move_towards.usage_info}"));
    this._r788385bc871e44 = presetManager.createNamedNumberInput(
      new NumberInputParam(1, 1, 100),
      "${wiredfurni.params.move_towards.tiles}",
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(
        "${wiredfurni.params.move_towards.distance}",
        this._r788385bc871e44,
        SectionParam.COLLAPSED,
      ),
    );
  }
  onEditStart(event) {
    this._userSourceSelected = event.getBoolean(0);
    this._r788385bc871e44.value = event.getInt(1);
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._r788385bc871e44.value];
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
