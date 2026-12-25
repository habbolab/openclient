var SetSpeechVisibility = class extends DefaultActionType {
  static {
    __name(this, "SetSpeechVisibility");
  }
  _warningTextPreset;
  _colors;
  get code() {
    return ActionTypeCodes.SET_SPEECH_VISIBILITY;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get allowDelaying() {
    return false;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._warningTextPreset = presetManager.createUsageWarningSection("${wiredfurni.params.speech_visibility.warning}");
    this._colors = presetManager.createColorPalette(SpeechVisibilityColors.palette);
    wiredUIBuilder.addElements(
      this._warningTextPreset,
      presetManager.createUsageInfoSection("${wiredfurni.params.speech_visibility.usage_info}"),
      presetManager.createSection("${wiredfurni.params.speech_visibility.indicator_color}", this._colors),
    );
  }
  onEditStart(event) {
    this._warningTextPreset.visible =
      event.wiredContext._globalVariableInfo == null ||
      !event.wiredContext._globalVariableInfo.isSpeechVisibilityEnabled;
    this._colors.color = SpeechVisibilityColors.color(event.getInt(0));
  }
  readIntParamsFromForm() {
    return [SpeechVisibilityColors.id(this._colors.color)];
  }
  userSelectionTitle(index) {
    return "wiredfurni.params.speech_visibility.audience";
  }
  advancedAlwaysVisible() {
    return true;
  }
};
