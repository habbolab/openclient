var LinkDataframeReceivePreset = class extends WiredUIPreset {
  static {
    __name(this, "LinkDataframeReceivePreset");
  }
  _rows = [];
  _countDropdown;
  _content;
  _count = 0;
  _initializing = false;
  _loadError = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset() {
    let e = [];
    for (let r = 0; r <= LinkDataframeCodec.MAX_ROWS; r++) e.push(new ExpandableDropdownOption(r, String(r)));
    this._countDropdown = this._presetManager.createDropdown(new DropdownParam("", e, (r) => this.onCountChanged(r)));
    let t = [this._presetManager.createSection("${wiredfurni.params.link.row_count}", this._countDropdown)];
    for (let r = 0; r < LinkDataframeCodec.MAX_ROWS; r++) {
      let a = this._presetManager.createLinkDataframeReceiveRow(r, () => this.onRowChanged());
      a.visible = false;
      this._rows.push(a);
      t.push(a);
    }
    this._content = this._presetManager.createSimpleListView(true, t);
  }
  initialize(e) {
    this.hideDetachedWindows();
    this._initializing = true;
    let t = e.intParams;
    let r = t.length === 13 ? LinkDataframeCodec.decode(e.stringParam, t[0]) : null;
    this._loadError =
      r == null || e.variableIds.length !== LinkDataframeCodec.MAX_ROWS
        ? "wiredfurni.error.link.invalid_dataframe"
        : null;
    if (this._loadError != null) {
      this._count = 0;
      this._countDropdown.selectedId = 0;
      for (let a of this._rows) a.visible = false;
      this._initializing = false;
      return;
    }
    this._count = t[0] | 0;
    this._countDropdown.selectedId = this._count;
    for (let a = 0; a < LinkDataframeCodec.MAX_ROWS; a++) {
      let s = a < this._count ? r[a] : ["", ""];
      this._rows[a].initialize(s[0], s[1], t[a + 1], e.variableIds[a], e.wiredContext.roomVariablesList);
      this._rows[a].visible = a < this._count;
    }
    this._initializing = false;
    this._content.resize();
  }
  get intParams() {
    let e = [this._count];
    for (let t of this._rows) e.push(t.kind);
    return e;
  }
  get stringParam() {
    let e = [];
    for (let t = 0; t < this._count; t++) e.push([this._rows[t].key, this._rows[t].text]);
    return JSON.stringify(e);
  }
  get variableIds() {
    return this._rows.map((e) => e.variableId);
  }
  readVariableIds() {
    for (let e = 0; e < this._count; e++) this._rows[e].finalizeVariable();
    return this.variableIds;
  }
  get validationActive() {
    return !this.disposed;
  }
  get validationError() {
    if (this._loadError != null) return this.localizedError(this._loadError);
    let e = [];
    let t = [];
    for (let r = 0; r < this._count; r++) {
      let a = this._rows[r];
      let s = a.validationError;
      if (s != null)
        return this.localizations.getLocalizationWithParams(
          "wiredfurni.params.link.row_error",
          "",
          "number",
          String(r + 1),
          "error",
          this.localizedError(s),
        );
      if (e.includes(a.key)) return this.localizedError("wiredfurni.error.variables.name_uniq");
      e.push(a.key);
      let o = a.kind === LinkDataframeCodec.PLACEHOLDER_DESTINATION ? `text:${a.text}` : `variable:${a.variableId}`;
      if (t.includes(o)) return this.localizedError("wiredfurni.error.link.destination_conflict");
      t.push(o);
    }
    return this.localizedError(LinkDataframeCodec.storageError(this.stringParam, this.intParams, this.variableIds));
  }
  localizedError(e) {
    return e == null ? null : this.localizations.getLocalization(e);
  }
  hideDetachedWindows() {}
  onCountChanged(e) {
    if (!(this._initializing || this._content == null || e.id === this._count)) {
      this._count = e.id;
      for (let t = 0; t < this._rows.length; t++) this._rows[t].visible = t < this._count;
      this.onRowChanged();
    }
  }
  onRowChanged() {
    this._content.resize();
    this._roomEvents.wiredCtrl.resizeFrame();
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
      this.hideDetachedWindows();
      super.dispose();
      this._rows = this._countDropdown = this._content = null;
    }
  }
};
