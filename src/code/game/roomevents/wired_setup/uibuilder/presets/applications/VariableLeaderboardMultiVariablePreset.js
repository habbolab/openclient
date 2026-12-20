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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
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
    let presets = [text, button];
    for (let i = 0; i < VariableLeaderboardMultiVariablePreset.MAX_ROWS; i++) {
      let text = presetManager.createText(" ", new TextParam(TextParam.MODE_STRETCH));
      let textInput = presetManager.createTextInput(
        new TextInputParam("", VariableLeaderboardConfigCodec.MAX_OVERRIDE_LENGTH),
      );
      textInput.addListener((event) => this.onDisplayNameChanged(i, event));
      let simpleListView = presetManager.createSimpleListView(false, [text, textInput], true);
      simpleListView.visible = false;
      this._rows.push(simpleListView);
      this._labels.push(text);
      this._displayNameInputs.push(textInput);
      this._variableIds.push(null);
      this._suggestions.push(null);
      presets.push(simpleListView);
    }
    this._content = presetManager.createSimpleListView(true, presets);
  }
  initialize(variableLeaderboardContext, variableLeaderboardConfig) {
    this._refreshing = true;
    this._rowCount = 0;
    if (variableLeaderboardContext != null)
      for (let choice of variableLeaderboardContext.choices)
        this.activateRow(
          choice.variableId,
          choice.technicalName,
          VariableLeaderboardDisplayNameFormatter.suggest(choice.technicalName),
          variableLeaderboardConfig.displayOverrideFor(choice.variableId),
        );
    for (let i = this._rowCount; i < VariableLeaderboardMultiVariablePreset.MAX_ROWS; i++) {
      this._rows[i].visible = false;
      this._variableIds[i] = null;
      this._suggestions[i] = null;
    }
    let labelWidth = 0;
    for (let i = 0; i < this._rowCount; i++) labelWidth = Math.max(labelWidth, this._labels[i].width) | 0;
    for (let i = 0; i < this._rowCount; i++) this._labels[i].width = labelWidth;
    this._content.resize();
    this._refreshing = false;
  }
  get displayOverrides() {
    let overrides = {};
    for (let i = 0; i < this._rowCount; i++) {
      let text = this._displayNameInputs[i].text;
      if (text.length > 0 && text !== this._suggestions[i]) {
        overrides[this._variableIds[i]] = text;
      }
    }
    return overrides;
  }
  activateRow(variableId, technicalName, suggestedName, displayOverride) {
    if (this._rowCount >= VariableLeaderboardMultiVariablePreset.MAX_ROWS) return;
    let rowIndex = this._rowCount++;
    this._variableIds[rowIndex] = variableId;
    this._suggestions[rowIndex] = suggestedName;
    this._labels[rowIndex].window.autoSize = TextFieldAutoSize.LEFT;
    this._labels[rowIndex].text = technicalName + " =";
    this._displayNameInputs[rowIndex].text =
      displayOverride == null || displayOverride.length === 0 ? suggestedName : displayOverride;
    this._rows[rowIndex].visible = true;
  }
  onSuggest() {
    this._refreshing = true;
    for (let i = 0; i < this._rowCount; i++) this._displayNameInputs[i].text = this._suggestions[i];
    this._refreshing = false;
    this.notifyChanged();
  }
  onDisplayNameChanged(rowIndex, event) {
    if (!this._refreshing && rowIndex < this._rowCount) {
      this.notifyChanged();
    }
  }
  notifyChanged() {
    this._onChange?.(this.displayOverrides);
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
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
