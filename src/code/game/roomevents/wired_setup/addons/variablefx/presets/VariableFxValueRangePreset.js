var VariableFxValueRangePreset = class extends WiredUIPreset {
  static {
    __name(this, "VariableFxValueRangePreset");
  }
  _messageListener;
  _state;
  _refreshing = false;
  _section;
  _minValueInput;
  _maxValueInput;
  setupPreset(messageListener) {
    this._messageListener = messageListener;
    this._minValueInput = this._presetManager.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, -1));
    this._maxValueInput = this._presetManager.createNumberInput(new NumberInputParam(100, -2147483648, 2147483647, -1));
    this._minValueInput.onValueChange = this.onRangeValueChange;
    this._maxValueInput.onValueChange = this.onRangeValueChange;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    let text = this._presetManager.createText("${wiredfurni.params.variablefx.value_range.info}", textParam);
    let minLabel = this._presetManager.createText("Min:", new TextParam(TextParam.MODE_STRETCH, false));
    minLabel.window.width = 26;
    let separatorLabel = this._presetManager.createText("-", new TextParam(TextParam.MODE_STRETCH, false));
    separatorLabel.window.width = 8;
    let maxLabel = this._presetManager.createText("Max:", new TextParam(TextParam.MODE_STRETCH, false));
    maxLabel.window.width = 30;
    let simpleListView = this._presetManager.createSimpleListView(
      false,
      [minLabel, this._minValueInput, separatorLabel, maxLabel, this._maxValueInput],
      true,
    );
    this._section = this._presetManager.createSection(
      "${wiredfurni.params.variablefx.value_range}",
      this._presetManager.createSimpleListView(true, [text, simpleListView]),
    );
  }
  init(state) {
    this._state = state;
    this.refreshForState(state);
  }
  applyToState(variableFxEditorState) {
    if (this.visible) {
      variableFxEditorState.defaultMinValue = this._minValueInput.value;
      variableFxEditorState.defaultMaxValue = this._maxValueInput.value;
    }
  }
  refreshForState(variableFxEditorState) {
    this._refreshing = true;
    this.visible = VariableFxEditorMetadata.categoryUsesValueRange(variableFxEditorState.categoryId);
    this._minValueInput.value = variableFxEditorState.defaultMinValue;
    this._maxValueInput.value = variableFxEditorState.defaultMaxValue;
    this._refreshing = false;
  }
  onRangeValueChange = __name((event) => {
    if (!this._refreshing) {
      this.applyToState(this._state);
      this._state.sanitize();
      this._messageListener.variableFxStateChanged(this._state, true);
    }
  }, "onRangeValueChange");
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
      this._section = null;
      this._minValueInput = null;
      this._maxValueInput = null;
    }
  }
};
