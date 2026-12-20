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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(sourceOptions) {
    let countOptions = [];
    for (let i = 0; i <= LinkDataframeCodec.MAX_ROWS; i++)
      countOptions.push(new ExpandableDropdownOption(i, String(i)));
    this._countDropdown = this._presetManager.createDropdown(
      new DropdownParam("", countOptions, (event) => this.onCountChanged(event)),
    );
    let sections = [this._presetManager.createSection("${wiredfurni.params.link.row_count}", this._countDropdown)];
    for (let i = 0; i < LinkDataframeCodec.MAX_ROWS; i++) {
      let linkDataframeSendRow = this._presetManager.createLinkDataframeSendRow(
        i,
        () => this.onRowChanged(),
        sourceOptions,
      );
      linkDataframeSendRow.visible = false;
      this._rows.push(linkDataframeSendRow);
      sections.push(linkDataframeSendRow);
    }
    this._content = this._presetManager.createSimpleListView(true, sections);
  }
  initialize(triggerable) {
    this.hideDetachedWindows();
    this._initializing = true;
    let intParams = triggerable.intParams;
    let rows = intParams.length === 37 ? LinkDataframeCodec.decode(triggerable.stringParam, intParams[0]) : null;
    this._loadError =
      rows == null || triggerable.variableIds.length !== LinkDataframeCodec.MAX_ROWS
        ? "wiredfurni.error.link.invalid_dataframe"
        : null;
    if (this._loadError != null) {
      this._count = 0;
      this._countDropdown.selectedId = 0;
      for (let row of this._rows) row.visible = false;
      this._initializing = false;
      return;
    }
    this._count = intParams[0] | 0;
    this._countDropdown.selectedId = this._count;
    for (let i = 0; i < LinkDataframeCodec.MAX_ROWS; i++) {
      let rowData = i < this._count ? rows[i] : ["", ""];
      let offset = 1 + i * 3;
      this._rows[i].initialize(
        rowData[0],
        rowData[1],
        intParams[offset],
        intParams[offset + 1],
        intParams[offset + 2],
        triggerable.variableIds[i],
        triggerable.wiredContext.roomVariablesList,
      );
      this._rows[i].visible = i < this._count;
    }
    this._initializing = false;
    this._content.resize();
  }
  onEditInitialized() {
    if (this._loadError == null) for (let row of this._rows) row.onEditInitialized();
  }
  setTarget(index, target) {
    this._rows[index | 0].target = target;
  }
  getTarget(index) {
    return this._rows[index | 0].target;
  }
  isSourcePickingDisabled(index) {
    index |= 0;
    return index >= this._count || this._rows[index].isSourcePickingDisabled();
  }
  get intParams() {
    let intParams = [this._count];
    for (let row of this._rows) intParams.push(row.mode, row.literal, row.target);
    return intParams;
  }
  get stringParam() {
    let entries = [];
    for (let i = 0; i < this._count; i++) entries.push([this._rows[i].key, this._rows[i].text]);
    return JSON.stringify(entries);
  }
  get variableIds() {
    return this._rows.map((row) => row.variableId);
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
    let keys = [];
    for (let i = 0; i < this._count; i++) {
      let row = this._rows[i];
      let validationError = row.validationError;
      if (validationError != null)
        return this.localizations.getLocalizationWithParams(
          "wiredfurni.params.link.row_error",
          "",
          "number",
          String(i + 1),
          "error",
          validationError,
        );
      if (keys.includes(row.key)) return this.localizedError("wiredfurni.error.variables.name_uniq");
      keys.push(row.key);
    }
    return this.localizedError(LinkDataframeCodec.storageError(this.stringParam, this.intParams, this.variableIds));
  }
  localizedError(key) {
    return key == null ? null : this.localizations.getLocalization(key);
  }
  hideDetachedWindows() {
    for (let row of this._rows) row.hideDetachedWindows();
  }
  onCountChanged(expandableDropdownOption) {
    if (!(this._initializing || this._content == null || expandableDropdownOption.id === this._count)) {
      this._count = expandableDropdownOption.id;
      for (let i = 0; i < this._rows.length; i++) {
        let row = this._rows[i];
        row.visible = i < this._count;
        if (!row.visible) {
          row.hideDetachedWindows();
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
      this.hideDetachedWindows();
      super.dispose();
      this._rows = this._countDropdown = this._content = null;
    }
  }
};
