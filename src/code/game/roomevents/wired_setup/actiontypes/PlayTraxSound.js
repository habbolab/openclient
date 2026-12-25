var PlayTraxSound = class extends DefaultActionType {
  static {
    __name(this, "PlayTraxSound");
  }
  _traxSampleSection;
  _packSourceGroup;
  _audienceGroup;
  get code() {
    return ActionTypeCodes.PLAY_TRAX_SOUND;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._traxSampleSection = presetManager.createTraxSampleSection(
      this.mergedSourceOptions(0),
      this.onSampleChanged.bind(this),
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    this._packSourceGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(
          0,
          "${wiredfurni.params.trax_sound.configured}",
          null,
          presetManager.createText("${wiredfurni.params.trax_sound.pack_required}", textParam),
        ),
        new RadioButtonParam(1, "${wiredfurni.params.trax_sound.custom_pack}"),
      ],
      this.onPackSourceChanged.bind(this),
    );
    this._audienceGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.trax_sound.everyone}"),
        new RadioButtonParam(1, "${wiredfurni.params.trax_sound.custom_audience}"),
      ],
      this.onAudienceChanged.bind(this),
    );
    wiredUIBuilder.addElements(
      this._traxSampleSection,
      presetManager.createSection("${wiredfurni.params.trax_sound.pack_source}", this._packSourceGroup),
      presetManager.createSection("${wiredfurni.params.trax_sound.audience}", this._audienceGroup),
    );
  }
  onEditStart(event) {
    this._traxSampleSection.init(event);
    this._packSourceGroup.selected = event.getInt(4);
    this._audienceGroup.selected = event.getInt(5);
  }
  onEditInitialized() {
    this._traxSampleSection.operand.onEditInitialized();
  }
  onEditEnd() {
    this._traxSampleSection.close();
  }
  readIntParamsFromForm() {
    return [
      this._traxSampleSection.selectedPackId,
      this._traxSampleSection.operand.option,
      this._traxSampleSection.operand.numberValue,
      this._traxSampleSection.operand.target,
      this._packSourceGroup.selected,
      this._audienceGroup.selected,
    ];
  }
  readVariableIdsFromForm() {
    return [
      this._traxSampleSection.operand.option === ValueOrVariableSection.OPTION_LITERAL
        ? WiredVariable.NO_VARIABLE_ID
        : this._traxSampleSection.operand.finalizeSelection,
    ];
  }
  onSampleChanged() {
    this._packSourceGroup.selected = 0;
  }
  onPackSourceChanged(selected) {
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
    this._traxSampleSection.operand.target = sourceType;
  }
  getMergedType(mergedIndex) {
    return this._traxSampleSection.operand.target;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(mergedIndex) {
    return true;
  }
  isInputSourceDisabled(mergedIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE
      ? this._traxSampleSection.operand.isSourcePickingDisabled()
      : sourceType === WiredInputSourcePicker.FURNI_SOURCE
        ? this._packSourceGroup.selected === 0
        : this._audienceGroup.selected === 0;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
