var PlayTraxSound = class extends DefaultActionType {
  static {
    __name(this, "PlayTraxSound");
  }
  _r21e887347bcd19;
  _r777db4cfe592b1;
  _r6c727d55952ee1;
  get code() {
    return ActionTypeCodes._rd27ada7c6b6846;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._r21e887347bcd19 = presetManager._r980a8884768755(
      this.mergedSourceOptions(0),
      this._r471f253d773a6a.bind(this),
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    this._r777db4cfe592b1 = presetManager.createRadioGroup(
      [
        new RadioButtonParam(
          0,
          "${wiredfurni.params.trax_sound.configured}",
          null,
          presetManager.createText("${wiredfurni.params.trax_sound.pack_required}", textParam),
        ),
        new RadioButtonParam(1, "${wiredfurni.params.trax_sound.custom_pack}"),
      ],
      this._r4bbe151824f26e.bind(this),
    );
    this._r6c727d55952ee1 = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.trax_sound.everyone}"),
        new RadioButtonParam(1, "${wiredfurni.params.trax_sound.custom_audience}"),
      ],
      this.onAudienceChanged.bind(this),
    );
    wiredUIBuilder.addElements(
      this._r21e887347bcd19,
      presetManager.createSection("${wiredfurni.params.trax_sound.pack_source}", this._r777db4cfe592b1),
      presetManager.createSection("${wiredfurni.params.trax_sound.audience}", this._r6c727d55952ee1),
    );
  }
  onEditStart(event) {
    this._r21e887347bcd19.init(event);
    this._r777db4cfe592b1.selected = event.getInt(4);
    this._r6c727d55952ee1.selected = event.getInt(5);
  }
  onEditInitialized() {
    this._r21e887347bcd19.operand.onEditInitialized();
  }
  onEditEnd() {
    this._r21e887347bcd19.close();
  }
  readIntParamsFromForm() {
    return [
      this._r21e887347bcd19._rc0130879dfc910,
      this._r21e887347bcd19.operand.option,
      this._r21e887347bcd19.operand.numberValue,
      this._r21e887347bcd19.operand.target,
      this._r777db4cfe592b1.selected,
      this._r6c727d55952ee1.selected,
    ];
  }
  readVariableIdsFromForm() {
    return [
      this._r21e887347bcd19.operand.option === ValueOrVariableSection.OPTION_LITERAL
        ? WiredVariable.NO_VARIABLE_ID
        : this._r21e887347bcd19.operand.finalizeSelection,
    ];
  }
  _r471f253d773a6a() {
    this._r777db4cfe592b1.selected = 0;
  }
  _r4bbe151824f26e(selected) {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
  }
  onAudienceChanged(event) {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.USER_SOURCE, 0);
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.trax_sound.custom_pack";
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.trax_sound.audience";
  }
  mergedSelections() {
    return [[1, 1]];
  }
  mergedSelectionTitle(mergedIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  setMergedType(mergedIndex, sourceType) {
    this._r21e887347bcd19.operand.target = sourceType;
  }
  getMergedType(mergedIndex) {
    return this._r21e887347bcd19.operand.target;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(mergedIndex) {
    return true;
  }
  isInputSourceDisabled(mergedIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE
      ? this._r21e887347bcd19.operand.isSourcePickingDisabled()
      : sourceType === WiredInputSourcePicker.FURNI_SOURCE
        ? this._r777db4cfe592b1.selected === 0
        : this._r6c727d55952ee1.selected === 0;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
