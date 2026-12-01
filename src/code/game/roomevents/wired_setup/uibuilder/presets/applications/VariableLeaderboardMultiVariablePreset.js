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
  setupPreset(e) {
    this._onChange = e;
    let t = this._presetManager;
    let r = new TextParam(TextParam.MODE_MULTILINE);
    r.textColor = this._presetWiredStyle.softTextColor;
    let a = t.createText("${wiredfurni.params.variable_leaderboard.multi_variable_info}", r);
    let s = t.createButton("${wiredfurni.params.variable_leaderboard.suggest}", () => this.onSuggest());
    let o = [a, s];
    for (let d = 0; d < VariableLeaderboardMultiVariablePreset.MAX_ROWS; d++) {
      let c = t.createText(" ", new TextParam(TextParam.MODE_STRETCH));
      let f = t.createTextInput(new TextInputParam("", VariableLeaderboardConfigCodec.MAX_OVERRIDE_LENGTH));
      f.addListener((b) => this.onDisplayNameChanged(d, b));
      let l = t.createSimpleListView(false, [c, f], true);
      l.visible = false;
      this._rows.push(l);
      this._labels.push(c);
      this._displayNameInputs.push(f);
      this._variableIds.push(null);
      this._suggestions.push(null);
      o.push(l);
    }
    this._content = t.createSimpleListView(true, o);
  }
  initialize(e, t) {
    this._refreshing = true;
    this._rowCount = 0;
    if (e != null)
      for (let a of e.choices)
        this.activateRow(
          a.variableId,
          a.technicalName,
          VariableLeaderboardDisplayNameFormatter.suggest(a.technicalName),
          t.displayOverrideFor(a.variableId),
        );
    for (let a = this._rowCount; a < VariableLeaderboardMultiVariablePreset.MAX_ROWS; a++) {
      this._rows[a].visible = false;
      this._variableIds[a] = null;
      this._suggestions[a] = null;
    }
    let r = 0;
    for (let a = 0; a < this._rowCount; a++) r = Math.max(r, this._labels[a].width) | 0;
    for (let a = 0; a < this._rowCount; a++) this._labels[a].width = r;
    this._content.resize();
    this._refreshing = false;
  }
  get displayOverrides() {
    let e = {};
    for (let t = 0; t < this._rowCount; t++) {
      let r = this._displayNameInputs[t].text;
      if (r.length > 0 && r !== this._suggestions[t]) {
        e[this._variableIds[t]] = r;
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
    for (let e = 0; e < this._rowCount; e++) this._displayNameInputs[e].text = this._suggestions[e];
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
