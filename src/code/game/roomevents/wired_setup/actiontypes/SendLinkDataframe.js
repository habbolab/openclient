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
  buildInputs(e, t, r) {
    this._dataframe = e.createLinkDataframeSend(this.mergedSourceOptions(0));
    r.addElements(this._dataframe);
  }
  onEditStart(e) {
    this._dataframe.initialize(e);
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
  furniSelectionTitle(e) {
    return e === 0 ? "wiredfurni.params.link.endpoints" : "wiredfurni.params.link.source_furni";
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.link.source_users";
  }
  mergedSelections() {
    let e = [];
    for (let t = 0; t < LinkDataframeCodec.MAX_ROWS; t++) e.push([t + 1, t]);
    return e;
  }
  setMergedType(e, t) {
    this._dataframe.setTarget(e, t);
  }
  getMergedType(e) {
    return this._dataframe == null || this._dataframe.disposed
      ? WiredInputSourcePicker.FURNI_SOURCE
      : this._dataframe.getTarget(e);
  }
  hasCustomTypePicker(e) {
    return true;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && this._dataframe.isSourcePickingDisabled(e);
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
