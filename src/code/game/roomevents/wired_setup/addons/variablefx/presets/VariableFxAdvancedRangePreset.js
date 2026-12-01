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
  setupPreset(e) {
    this._messageListener = e;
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
  init(e, t) {
    this._state = e;
    this._variables = t;
    this.refreshForSourceType(e);
  }
  applyToState(e, t = false) {
    if (this.visible) {
      this._overrideMinPreset.applyToState(e, t);
      this._overrideMaxPreset.applyToState(e, t);
    }
  }
  refreshForSourceType(e) {
    let t = this.visible;
    let r = this._sourceType;
    this._sourceType = e.sourceType;
    this.visible = VariableFxEditorMetadata.categoryUsesValueRange(e.categoryId);
    return this.visible ? (this.refreshRows(e), t !== this.visible || r !== this._sourceType) : t !== this.visible;
  }
  refreshRows(e) {
    this._overrideMinPreset.init(this._variables, e);
    this._overrideMaxPreset.init(this._variables, e);
  }
  onRowChange = __name(() => {
    this.applyToState(this._state);
    this._state.sanitize();
    this._messageListener.variableFxStateChanged(this._state, false);
  }, "onRowChange");
  get window() {
    return this._section.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._section.resizeToWidth(e);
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
