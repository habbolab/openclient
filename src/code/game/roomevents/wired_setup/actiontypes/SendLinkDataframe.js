var SendLinkDataframe = class extends DefaultActionType {
  static {
    __name(this, "SendLinkDataframe");
  }
  _dataframe = null;
  get code() {
    return ActionTypeCodes.SEND_LINK_DATAFRAME;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get allowScrolling() {
    return true;
  }
  get widthModifier() {
    return 1.4;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._dataframe = presetManager.createLinkDataframeSend(this.mergedSourceOptions(0));
    wiredUIBuilder.addElements(this._dataframe);
  }
  onEditStart(triggerable) {
    this._dataframe.initialize(triggerable);
  }
  onEditInitialized() {
    this._dataframe.onEditInitialized();
  }
  onEditEnd() {
    super.onEditEnd();
    this._dataframe.hideDetachedWindows();
  }
  readIntParamsFromForm() {
    return this._dataframe.intParams;
  }
  readStringParamFromForm() {
    return this._dataframe.stringParam;
  }
  readVariableIdsFromForm() {
    return this._dataframe.readVariableIds();
  }
  furniSelectionTitle(index) {
    return index === 0 ? "wiredfurni.params.link.endpoints" : "wiredfurni.params.link.source_furni";
  }
  userSelectionTitle(index) {
    return "wiredfurni.params.link.source_users";
  }
  mergedSelections() {
    let rows = [];
    for (let i = 0; i < LinkDataframeCodec.MAX_ROWS; i++) rows.push([i + 1, i]);
    return rows;
  }
  setMergedType(mergedIndex, sourceType) {
    this._dataframe.setTarget(mergedIndex, sourceType);
  }
  getMergedType(mergedIndex) {
    return this._dataframe == null || this._dataframe.disposed
      ? WiredInputSourcePicker.FURNI_SOURCE
      : this._dataframe.getTarget(mergedIndex);
  }
  hasCustomTypePicker(mergedIndex) {
    return true;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  mergedSelectionTitle(mergedIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  isInputSourceDisabled(mergedIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE && this._dataframe.isSourcePickingDisabled(mergedIndex);
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
