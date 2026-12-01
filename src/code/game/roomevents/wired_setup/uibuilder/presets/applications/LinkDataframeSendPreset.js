var LinkDataframeSendPreset = class extends WiredUIPreset {
  static {
    __name(this, "LinkDataframeSendPreset");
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
  setupPreset(e) {
    let t = [];
    for (let a = 0; a <= LinkDataframeCodec.MAX_ROWS; a++) t.push(new ExpandableDropdownOption(a, String(a)));
    this._countDropdown = this._presetManager.createDropdown(new DropdownParam("", t, (a) => this.onCountChanged(a)));
    let r = [this._presetManager.createSection("${wiredfurni.params.link.row_count}", this._countDropdown)];
    for (let a = 0; a < LinkDataframeCodec.MAX_ROWS; a++) {
      let s = this._presetManager.createLinkDataframeSendRow(a, () => this.onRowChanged(), e);
      s.visible = false;
      this._rows.push(s);
      r.push(s);
    }
    this._content = this._presetManager.createSimpleListView(true, r);
  }
  initialize(e) {
    this.hideDetachedWindows();
    this._initializing = true;
    let t = e.intParams;
    let r = t.length === 37 ? LinkDataframeCodec.decode(e.stringParam, t[0]) : null;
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
      let o = 1 + a * 3;
      this._rows[a].initialize(
        s[0],
        s[1],
        t[o],
        t[o + 1],
        t[o + 2],
        e.variableIds[a],
        e.wiredContext.roomVariablesList,
      );
      this._rows[a].visible = a < this._count;
    }
    this._initializing = false;
    this._content.resize();
  }
  onEditInitialized() {
    if (this._loadError == null) for (let e of this._rows) e.onEditInitialized();
  }
  setTarget(e, t) {
    this._rows[e | 0].target = t;
  }
  getTarget(e) {
    return this._rows[e | 0].target;
  }
  isSourcePickingDisabled(e) {
    e |= 0;
    return e >= this._count || this._rows[e].isSourcePickingDisabled();
  }
  get intParams() {
    let e = [this._count];
    for (let t of this._rows) e.push(t.mode, t.literal, t.target);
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
    for (let t = 0; t < this._count; t++) {
      let r = this._rows[t];
      let a = r.validationError;
      if (a != null)
        return this.localizations.getLocalizationWithParams(
          "wiredfurni.params.link.row_error",
          "",
          "number",
          String(t + 1),
          "error",
          a,
        );
      if (e.includes(r.key)) return this.localizedError("wiredfurni.error.variables.name_uniq");
      e.push(r.key);
    }
    return this.localizedError(LinkDataframeCodec.storageError(this.stringParam, this.intParams, this.variableIds));
  }
  localizedError(e) {
    return e == null ? null : this.localizations.getLocalization(e);
  }
  hideDetachedWindows() {
    for (let e of this._rows) e.hideDetachedWindows();
  }
  onCountChanged(e) {
    if (!(this._initializing || this._content == null || e.id === this._count)) {
      this._count = e.id;
      for (let t = 0; t < this._rows.length; t++) {
        let r = this._rows[t];
        r.visible = t < this._count;
        if (!r.visible) {
          r.hideDetachedWindows();
        }
        this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, t);
      }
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
