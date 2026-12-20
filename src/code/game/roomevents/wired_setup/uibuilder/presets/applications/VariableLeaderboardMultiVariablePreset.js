var VariableLeaderboardMultiVariablePreset = class VariableLeaderboardMultiVariablePreset extends WiredUIPreset {
  static {
    __name(this, "VariableLeaderboardMultiVariablePreset");
  }
  static MAX_ROWS = VariableLeaderboardConfigCodec.MAX_SELECTABLE_CHOICES;
  _onChange = null;
  _rows = [];
  _labels = [];
  _displayNameInputs = [];
  _variableIds = [];
  _suggestions = [];
  _content;
  _rowCount = 0;
  _refreshing = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(onChange) {
    this._onChange = onChange;
    let presetManager = this._presetManager;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    let text = presetManager.createText("${wiredfurni.params.variable_leaderboard.multi_variable_info}", textParam);
    let button = presetManager.createButton("${wiredfurni.params.variable_leaderboard.suggest}", () =>
      this.onSuggest(),
    );
    let o = [text, button];
    for (let i = 0; i < VariableLeaderboardMultiVariablePreset.MAX_ROWS; i++) {
      let text = presetManager.createText(" ", new TextParam(TextParam.MODE_STRETCH));
      let textInput = presetManager.createTextInput(
        new TextInputParam("", VariableLeaderboardConfigCodec.MAX_OVERRIDE_LENGTH),
      );
      textInput.addListener((b) => this.onDisplayNameChanged(i, b));
      let simpleListView = presetManager.createSimpleListView(false, [text, textInput], true);
      simpleListView.visible = false;
      this._rows.push(simpleListView);
      this._labels.push(text);
      this._displayNameInputs.push(textInput);
      this._variableIds.push(null);
      this._suggestions.push(null);
      o.push(simpleListView);
    }
    this._content = presetManager.createSimpleListView(true, o);
  }
  initialize(variableLeaderboardContext, variableLeaderboardConfig) {
    this._refreshing = true;
    this._rowCount = 0;
    if (variableLeaderboardContext != null)
      for (let a of variableLeaderboardContext.choices)
        this.activateRow(
          a.variableId,
          a.technicalName,
          VariableLeaderboardDisplayNameFormatter.suggest(a.technicalName),
          variableLeaderboardConfig.displayOverrideFor(a.variableId),
        );
    for (let i = this._rowCount; i < VariableLeaderboardMultiVariablePreset.MAX_ROWS; i++) {
      this._rows[i].visible = false;
      this._variableIds[i] = null;
      this._suggestions[i] = null;
    }
    let r = 0;
    for (let i = 0; i < this._rowCount; i++) r = Math.max(r, this._labels[i].width) | 0;
    for (let i = 0; i < this._rowCount; i++) this._labels[i].width = r;
    this._content.resize();
    this._refreshing = false;
  }
  get displayOverrides() {
    let e = {};
    for (let i = 0; i < this._rowCount; i++) {
      let text = this._displayNameInputs[i].text;
      if (text.length > 0 && text !== this._suggestions[i]) {
        e[this._variableIds[i]] = text;
      }
    }
    return e;
  }
  activateRow(e, t, r, a) {
    if (this._rowCount >= VariableLeaderboardMultiVariablePreset.MAX_ROWS) return;
    let s = this._rowCount++;
    this._variableIds[s] = e;
    this._suggestions[s] = r;
    this._labels[s].window.autoSize = TextFieldAutoSize.LEFT;
    this._labels[s].text = t + " =";
    this._displayNameInputs[s].text = a == null || a.length === 0 ? r : a;
    this._rows[s].visible = true;
  }
  onSuggest() {
    this._refreshing = true;
    for (let i = 0; i < this._rowCount; i++) this._displayNameInputs[i].text = this._suggestions[i];
    this._refreshing = false;
    this.notifyChanged();
  }
  onDisplayNameChanged(e, t) {
    if (!this._refreshing && e < this._rowCount) {
      this.notifyChanged();
    }
  }
  notifyChanged() {
    this._onChange?.(this.displayOverrides);
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._content.resizeToWidth(e);
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._onChange = null;
      this._rows =
        this._labels =
        this._displayNameInputs =
        this._variableIds =
        this._suggestions =
        this._content =
          null;
    }
  }
};
