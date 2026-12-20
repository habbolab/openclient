var ChestItemTypeScanner = class ChestItemTypeScanner extends DefaultAddonType {
  static {
    __name(this, "ChestItemTypeScanner");
  }
  _chooseVariableSection = null;
  _scanningMode = null;
  get code() {
    return AddonCodes.CHEST_ITEM_TYPE_SCANNER;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.chest_item_type_scanner.info}");
    this._chooseVariableSection = presetManager.createChooseVariableSection(
      0,
      null,
      ChestItemTypeScanner.variableSelectionFilter,
    );
    this._scanningMode = presetManager.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.chest_item_type_scanner.0}"),
      new RadioButtonParam(1, "${wiredfurni.params.chest_item_type_scanner.1}"),
    ]);
    let section = presetManager.createSection(
      "${wiredfurni.params.chest_item_type_scanner}",
      this._scanningMode,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(usageInfoSection, this._chooseVariableSection, section);
  }
  onEditStart(triggerable) {
    let variableId = triggerable.variableIds[0] ?? "";
    this._chooseVariableSection.init(
      triggerable.wiredContext.roomVariablesList,
      variableId,
      VariableExtraSourceTypes.CONTEXT_SOURCE,
    );
    this._scanningMode.selected = triggerable.getInt(0);
  }
  onEditInitialized() {
    this._chooseVariableSection.onEditInitialized();
  }
  readVariableIdsFromForm() {
    return [this._chooseVariableSection.finalizeSelection];
  }
  readIntParamsFromForm() {
    return [this._scanningMode.selected];
  }
  furniSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.furni.title.item_types"
      : "wiredfurni.params.sources.furni.title.chests";
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.hasValue && wiredVariable.canCreateAndDelete && wiredVariable.canWriteValue;
  }
};
