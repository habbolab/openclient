var CinematicSpeech = class CinematicSpeech extends CinematicFollow {
  static {
    __name(this, "CinematicSpeech");
  }
  static NOTIFICATION_INFO = 211;
  _text;
  _r0c27ea2717f060;
  _r4b21ba29e80717;
  _showNext;
  _r2fe26330fdf5bc;
  _r8e0a0548b62a7b;
  _rbb9ed2429d57b6;
  _toolCompletionFlags;
  get code() {
    return ActionTypeCodes._r30273c955f6cfc;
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
  buildInputs(e, t, r) {
    this._text = e.createMessageEditor(
      new TextAreaParam(58, -1, 8, -1, 400, "", null, null, true, true),
      () => CinematicSpeech.NOTIFICATION_INFO,
      () => 0,
      () => 0,
      () => "",
    );
    this._r4b21ba29e80717 = e.createNumberInput(new NumberInputParam(4e3, 1e3, 6e4, 65));
    this._r2fe26330fdf5bc = e.createNumberInput(new NumberInputParam(1e3, 0, 6e4, 65));
    this._showNext = e.createCheckboxOption(
      new CheckboxOptionParam(this.l("cinematic.speech.show_next"), -1, this._r2fe26330fdf5bc),
    );
    this._r0c27ea2717f060 = e.createCheckboxOption(
      new CheckboxOptionParam(this.l("cinematic.speech.timeout"), -1, this._r4b21ba29e80717),
    );
    this._r8e0a0548b62a7b = e.createCheckboxOption(new CheckboxOptionParam(this.l("cinematic.speech.reveal")));
    let a = this.l("cinematic.speech.speaker_side");
    this._rbb9ed2429d57b6 = e.createDropdown(
      new DropdownParam(a, [
        new ExpandableDropdownOption(0, this.l("cinematic.speech.speaker_side.0")),
        new ExpandableDropdownOption(1, this.l("cinematic.speech.speaker_side.1")),
      ]),
    );
    this._toolCompletionFlags = e._r36f7f842f08afe(this.mergedSourceOptions(2));
    r.addElements(
      e.createUsageInfoSection(this.l("cinematic.speech.usage"), true),
      e.createSection(this.l("message"), this._text),
      e.createSection(
        this.l("cinematic.speech.lifetime"),
        e.createSimpleListView(true, [this._showNext, this._r0c27ea2717f060]),
      ),
      e.createSection(
        this.l("cinematic.speech.visual_settings"),
        e.createSimpleListView(true, [this._r8e0a0548b62a7b, e.createText(a), this._rbb9ed2429d57b6]),
      ),
      e.createSection(this.l("cinematic.speech.completion"), this._toolCompletionFlags, SectionParam.COLLAPSED),
    );
  }
  onEditStart(event) {
    super.onEditStart(event);
    this._text.text = event.stringParam;
    this._text.setTextReferences(event.wiredContext.textPlaceholders);
    this._r0c27ea2717f060.selected = event.getBoolean(1);
    this._r4b21ba29e80717.value = event.getInt(2);
    this._r8e0a0548b62a7b.selected = event.getBoolean(3);
    this._showNext.selected = event.getBoolean(4);
    this._r2fe26330fdf5bc.value = event.getInt(5);
    this._toolCompletionFlags.init(event);
    this._rbb9ed2429d57b6.selectedId = event.getInt(10);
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
      Number(this._r0c27ea2717f060.selected),
      this._r4b21ba29e80717.value,
      Number(this._r8e0a0548b62a7b.selected),
      Number(this._showNext.selected),
      this._r2fe26330fdf5bc.value,
      ...this._toolCompletionFlags.intParams,
      this._rbb9ed2429d57b6.selectedId,
      this._toolCompletionFlags._r1f1295eb5c828f,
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
  mergedSourceOptions(e) {
    return e === 2
      ? [
          WiredInputSourcePicker.FURNI_SOURCE,
          WiredInputSourcePicker.USER_SOURCE,
          VariableExtraSourceTypes.GLOBAL_SOURCE,
          VariableExtraSourceTypes.CONTEXT_SOURCE,
        ]
      : super.mergedSourceOptions(e);
  }
  getCustomSourcesForMergedType(e) {
    return e === 2 ? [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE] : [];
  }
  hasCustomTypePicker(e) {
    return e !== 0;
  }
  setMergedType(e, t) {
    if (e === 2) {
      this._toolCompletionFlags.operand.target = t;
    } else {
      super.setMergedType(e, t);
    }
  }
  getMergedType(e) {
    return e === 2 ? this._toolCompletionFlags.operand.target : super.getMergedType(e);
  }
  isInputSourceDisabled(e, t) {
    return (
      t === WiredInputSourcePicker.MERGED_SOURCE &&
      e === 2 &&
      this._toolCompletionFlags.operand.isSourcePickingDisabled()
    );
  }
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.cinematic.speech.speakers"
      : e === 2
        ? "wiredfurni.params.sources.merged.title.variables_reference"
        : super.mergedSelectionTitle(e);
  }
};
