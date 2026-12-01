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
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.chest_item_type_scanner.info}");
    this._chooseVariableSection = e.createChooseVariableSection(0, null, ChestItemTypeScanner.variableSelectionFilter);
    this._scanningMode = e.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.chest_item_type_scanner.0}"),
      new RadioButtonParam(1, "${wiredfurni.params.chest_item_type_scanner.1}"),
    ]);
    let s = e.createSection("${wiredfurni.params.chest_item_type_scanner}", this._scanningMode, SectionParam.COLLAPSED);
    r.addElements(a, this._chooseVariableSection, s);
  }
  onEditStart(e) {
    let t = e.variableIds[0] ?? "";
    this._chooseVariableSection.init(e.wiredContext.roomVariablesList, t, VariableExtraSourceTypes.CONTEXT_SOURCE);
    this._scanningMode.selected = e.getInt(0);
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
  furniSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.furni.title.item_types"
      : "wiredfurni.params.sources.furni.title.chests";
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  static variableSelectionFilter(e) {
    return e.hasValue && e.canCreateAndDelete && e.canWriteValue;
  }
};
