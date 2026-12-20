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
    for (let i = 0; i <= LinkDataframeCodec.MAX_ROWS; i++) t.push(new ExpandableDropdownOption(i, String(i)));
    this._countDropdown = this._presetManager.createDropdown(
      new DropdownParam("", t, (event) => this.onCountChanged(event)),
    );
    let r = [this._presetManager.createSection("${wiredfurni.params.link.row_count}", this._countDropdown)];
    for (let i = 0; i < LinkDataframeCodec.MAX_ROWS; i++) {
      let linkDataframeSendRow = this._presetManager.createLinkDataframeSendRow(i, () => this.onRowChanged(), e);
      linkDataframeSendRow.visible = false;
      this._rows.push(linkDataframeSendRow);
      r.push(linkDataframeSendRow);
    }
    this._content = this._presetManager.createSimpleListView(true, r);
  }
  initialize(triggerable) {
    this.hideDetachedWindows();
    this._initializing = true;
    let intParams = triggerable.intParams;
    let r = intParams.length === 37 ? LinkDataframeCodec.decode(triggerable.stringParam, intParams[0]) : null;
    this._loadError =
      r == null || triggerable.variableIds.length !== LinkDataframeCodec.MAX_ROWS
        ? "wiredfurni.error.link.invalid_dataframe"
        : null;
    if (this._loadError != null) {
      this._count = 0;
      this._countDropdown.selectedId = 0;
      for (let a of this._rows) a.visible = false;
      this._initializing = false;
      return;
    }
    this._count = intParams[0] | 0;
    this._countDropdown.selectedId = this._count;
    for (let i = 0; i < LinkDataframeCodec.MAX_ROWS; i++) {
      let s = i < this._count ? r[i] : ["", ""];
      let o = 1 + i * 3;
      this._rows[i].initialize(
        s[0],
        s[1],
        intParams[o],
        intParams[o + 1],
        intParams[o + 2],
        triggerable.variableIds[i],
        triggerable.wiredContext.roomVariablesList,
      );
      this._rows[i].visible = i < this._count;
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
    for (let i = 0; i < this._count; i++) e.push([this._rows[i].key, this._rows[i].text]);
    return JSON.stringify(e);
  }
  get variableIds() {
    return this._rows.map((e) => e.variableId);
  }
  readVariableIds() {
    for (let i = 0; i < this._count; i++) this._rows[i].finalizeVariable();
    return this.variableIds;
  }
  get validationActive() {
    return !this.disposed;
  }
  get validationError() {
    if (this._loadError != null) return this.localizedError(this._loadError);
    let e = [];
    for (let i = 0; i < this._count; i++) {
      let r = this._rows[i];
      let validationError = r.validationError;
      if (validationError != null)
        return this.localizations.getLocalizationWithParams(
          "wiredfurni.params.link.row_error",
          "",
          "number",
          String(i + 1),
          "error",
          validationError,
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
  onCountChanged(expandableDropdownOption) {
    if (!(this._initializing || this._content == null || expandableDropdownOption.id === this._count)) {
      this._count = expandableDropdownOption.id;
      for (let i = 0; i < this._rows.length; i++) {
        let r = this._rows[i];
        r.visible = i < this._count;
        if (!r.visible) {
          r.hideDetachedWindows();
        }
        this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, i);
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
