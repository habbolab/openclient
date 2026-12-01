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
  setupPreset(e) {
    this._messageListener = e;
    this._minValueInput = this._presetManager.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, -1));
    this._maxValueInput = this._presetManager.createNumberInput(new NumberInputParam(100, -2147483648, 2147483647, -1));
    this._minValueInput.onValueChange = this.onRangeValueChange;
    this._maxValueInput.onValueChange = this.onRangeValueChange;
    let t = new TextParam(TextParam.MODE_MULTILINE);
    t.textColor = this._presetWiredStyle.softTextColor;
    let r = this._presetManager.createText("${wiredfurni.params.variablefx.value_range.info}", t);
    let a = this._presetManager.createText("Min:", new TextParam(TextParam.MODE_STRETCH, false));
    a.window.width = 26;
    let s = this._presetManager.createText("-", new TextParam(TextParam.MODE_STRETCH, false));
    s.window.width = 8;
    let o = this._presetManager.createText("Max:", new TextParam(TextParam.MODE_STRETCH, false));
    o.window.width = 30;
    let d = this._presetManager.createSimpleListView(false, [a, this._minValueInput, s, o, this._maxValueInput], true);
    this._section = this._presetManager.createSection(
      "${wiredfurni.params.variablefx.value_range}",
      this._presetManager.createSimpleListView(true, [r, d]),
    );
  }
  init(e) {
    this._state = e;
    this.refreshForState(e);
  }
  applyToState(e) {
    if (this.visible) {
      e.defaultMinValue = this._minValueInput.value;
      e.defaultMaxValue = this._maxValueInput.value;
    }
  }
  refreshForState(e) {
    this._refreshing = true;
    this.visible = VariableFxEditorMetadata.categoryUsesValueRange(e.categoryId);
    this._minValueInput.value = e.defaultMinValue;
    this._maxValueInput.value = e.defaultMaxValue;
    this._refreshing = false;
  }
  onRangeValueChange = __name((e) => {
    if (!this._refreshing) {
      this.applyToState(this._state);
      this._state.sanitize();
      this._messageListener.variableFxStateChanged(this._state, true);
    }
  }, "onRangeValueChange");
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
      this._section = null;
      this._minValueInput = null;
      this._maxValueInput = null;
    }
  }
};
