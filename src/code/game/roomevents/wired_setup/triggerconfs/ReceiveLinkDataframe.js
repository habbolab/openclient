var ReceiveLinkDataframe = class extends DefaultTriggerConf {
  static {
    __name(this, "ReceiveLinkDataframe");
  }
  _dataframe;
  get code() {
    return TriggerConfCodes.RECEIVE_LINK_DATAFRAME;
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
    this._dataframe = e.createLinkDataframeReceive();
    r.addElements(this._dataframe);
  }
  onEditStart(e) {
    this._dataframe.initialize(e);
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
  get forceHidePickFurniInstructions() {
    return true;
  }
};
