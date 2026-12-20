var VariableFxAdvancedRangePreset = class extends WiredUIPreset {
  static {
    __name(this, "VariableFxAdvancedRangePreset");
  }
  _messageListener;
  _state;
  _variables;
  _section;
  _contentListView;
  _overrideMinPreset;
  _overrideMaxPreset;
  _sourceType = -2147483648;
  setupPreset(messageListener) {
    this._messageListener = messageListener;
    this._overrideMinPreset = this._presetManager.createVariableFxVariableOverrideRowPreset(
      VariableFxVariableOverrideRowPreset.MINIMUM,
      this.onRowChange,
    );
    this._overrideMaxPreset = this._presetManager.createVariableFxVariableOverrideRowPreset(
      VariableFxVariableOverrideRowPreset.MAXIMUM,
      this.onRowChange,
    );
    this._contentListView = this._presetManager.createSimpleListView(true, [
      this._overrideMinPreset,
      this._overrideMaxPreset,
    ]);
    this._contentListView.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._section = this._presetManager.createSection(
      "${wiredfurni.params.variablefx.advanced.range}",
      this._contentListView,
      SectionParam.COLLAPSED,
    );
  }
  init(state, variables) {
    this._state = state;
    this._variables = variables;
    this.refreshForSourceType(state);
  }
  applyToState(variableFxEditorState, finalize = false) {
    if (this.visible) {
      this._overrideMinPreset.applyToState(variableFxEditorState, finalize);
      this._overrideMaxPreset.applyToState(variableFxEditorState, finalize);
    }
  }
  refreshForSourceType(variableFxEditorState) {
    let visible = this.visible;
    let sourceType = this._sourceType;
    this._sourceType = variableFxEditorState.sourceType;
    this.visible = VariableFxEditorMetadata.categoryUsesValueRange(variableFxEditorState.categoryId);
    return this.visible
      ? (this.refreshRows(variableFxEditorState), visible !== this.visible || sourceType !== this._sourceType)
      : visible !== this.visible;
  }
  refreshRows(variableFxEditorState) {
    this._overrideMinPreset.init(this._variables, variableFxEditorState);
    this._overrideMaxPreset.init(this._variables, variableFxEditorState);
  }
  onRowChange = __name(() => {
    this.applyToState(this._state);
    this._state.sanitize();
    this._messageListener.variableFxStateChanged(this._state, false);
  }, "onRowChange");
  get window() {
    return this._section.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
  }
  get childPresets() {
    return [this._section];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._messageListener = null;
      this._state = null;
      this._variables = null;
      this._section = null;
      this._contentListView = null;
      this._overrideMinPreset = null;
      this._overrideMaxPreset = null;
    }
  }
};
