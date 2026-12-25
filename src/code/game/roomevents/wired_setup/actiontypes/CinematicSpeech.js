var CinematicSpeech = class CinematicSpeech extends CinematicFollow {
  static {
    __name(this, "CinematicSpeech");
  }
  static NOTIFICATION_INFO = 211;
  _text;
  _timeoutOption;
  _timeoutDuration;
  _showNext;
  _showNextDelay;
  _revealOption;
  _speakerSideDropdown;
  _toolCompletionFlags;
  get code() {
    return ActionTypeCodes.CINEMATIC_SPEECH;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get widthModifier() {
    return 1.5;
  }
  get allowScrolling() {
    return true;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._text = presetManager.createMessageEditor(
      new TextAreaParam(58, -1, 8, -1, 400, "", null, null, true, true),
      () => CinematicSpeech.NOTIFICATION_INFO,
      () => 0,
      () => 0,
      () => "",
    );
    this._timeoutDuration = presetManager.createNumberInput(new NumberInputParam(4e3, 1e3, 6e4, 65));
    this._showNextDelay = presetManager.createNumberInput(new NumberInputParam(1e3, 0, 6e4, 65));
    this._showNext = presetManager.createCheckboxOption(
      new CheckboxOptionParam(this.l("cinematic.speech.show_next"), -1, this._showNextDelay),
    );
    this._timeoutOption = presetManager.createCheckboxOption(
      new CheckboxOptionParam(this.l("cinematic.speech.timeout"), -1, this._timeoutDuration),
    );
    this._revealOption = presetManager.createCheckboxOption(new CheckboxOptionParam(this.l("cinematic.speech.reveal")));
    let speakerSideLabel = this.l("cinematic.speech.speaker_side");
    this._speakerSideDropdown = presetManager.createDropdown(
      new DropdownParam(speakerSideLabel, [
        new ExpandableDropdownOption(0, this.l("cinematic.speech.speaker_side.0")),
        new ExpandableDropdownOption(1, this.l("cinematic.speech.speaker_side.1")),
      ]),
    );
    this._toolCompletionFlags = presetManager.createCinematicSpeechCompletionPreset(this.mergedSourceOptions(2));
    wiredUIBuilder.addElements(
      presetManager.createUsageInfoSection(this.l("cinematic.speech.usage"), true),
      presetManager.createSection(this.l("message"), this._text),
      presetManager.createSection(
        this.l("cinematic.speech.lifetime"),
        presetManager.createSimpleListView(true, [this._showNext, this._timeoutOption]),
      ),
      presetManager.createSection(
        this.l("cinematic.speech.visual_settings"),
        presetManager.createSimpleListView(true, [
          this._revealOption,
          presetManager.createText(speakerSideLabel),
          this._speakerSideDropdown,
        ]),
      ),
      presetManager.createSection(
        this.l("cinematic.speech.completion"),
        this._toolCompletionFlags,
        SectionParam.COLLAPSED,
      ),
    );
  }
  onEditStart(event) {
    super.onEditStart(event);
    this._text.text = event.stringParam;
    this._text.setTextReferences(event.wiredContext.textPlaceholders);
    this._timeoutOption.selected = event.getBoolean(1);
    this._timeoutDuration.value = event.getInt(2);
    this._revealOption.selected = event.getBoolean(3);
    this._showNext.selected = event.getBoolean(4);
    this._showNextDelay.value = event.getInt(5);
    this._toolCompletionFlags.init(event);
    this._speakerSideDropdown.selectedId = event.getInt(10);
  }
  onEditInitialized() {
    this._toolCompletionFlags.onEditInitialized();
  }
  onEditEnd() {
    super.onEditEnd();
    this._text.hideEditor();
    this._toolCompletionFlags.hideDetachedWindows();
  }
  readStringParamFromForm() {
    return this._text.text;
  }
  readIntParamsFromForm() {
    return [
      ...super.readIntParamsFromForm(),
      Number(this._timeoutOption.selected),
      this._timeoutDuration.value,
      Number(this._revealOption.selected),
      Number(this._showNext.selected),
      this._showNextDelay.value,
      ...this._toolCompletionFlags.intParams,
      this._speakerSideDropdown.selectedId,
      this._toolCompletionFlags.completionFlags,
    ];
  }
  readVariableIdsFromForm() {
    return this._toolCompletionFlags.variableIds;
  }
  mergedSelections() {
    return [
      [0, 1],
      [-1, 0],
      [1, 2],
    ];
  }
  mergedSourceOptions(selectionIndex) {
    return selectionIndex === 2
      ? [
          WiredInputSourcePicker.FURNI_SOURCE,
          WiredInputSourcePicker.USER_SOURCE,
          VariableExtraSourceTypes.GLOBAL_SOURCE,
          VariableExtraSourceTypes.CONTEXT_SOURCE,
        ]
      : super.mergedSourceOptions(selectionIndex);
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return selectionIndex === 2
      ? [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE]
      : [];
  }
  hasCustomTypePicker(selectionIndex) {
    return selectionIndex !== 0;
  }
  setMergedType(selectionIndex, sourceType) {
    if (selectionIndex === 2) {
      this._toolCompletionFlags.operand.target = sourceType;
    } else {
      super.setMergedType(selectionIndex, sourceType);
    }
  }
  getMergedType(selectionIndex) {
    return selectionIndex === 2 ? this._toolCompletionFlags.operand.target : super.getMergedType(selectionIndex);
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return (
      sourceType === WiredInputSourcePicker.MERGED_SOURCE &&
      selectionIndex === 2 &&
      this._toolCompletionFlags.operand.isSourcePickingDisabled()
    );
  }
  mergedSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.cinematic.speech.speakers"
      : selectionIndex === 2
        ? "wiredfurni.params.sources.merged.title.variables_reference"
        : super.mergedSelectionTitle(selectionIndex);
  }
};
