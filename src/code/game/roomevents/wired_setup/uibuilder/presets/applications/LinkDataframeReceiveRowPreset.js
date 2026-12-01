var LinkDataframeReceiveRowPreset = class LinkDataframeReceiveRowPreset extends WiredUIPreset {
  static {
    __name(this, "LinkDataframeReceiveRowPreset");
  }
  _key;
  _kind;
  _placeholder;
  _placeholderRow;
  _variable;
  _variableRow;
  _content;
  _section;
  _variableId = null;
  _initializing = false;
  _onChange;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    this._onChange = t;
    let r = this._presetManager;
    this._key = r.createTextInput(new TextInputParam("", 40, null, -1, null, true, null, false));
    this._kind = r.createDropdown(
      new DropdownParam(
        "",
        [
          new ExpandableDropdownOption(0, "${wiredfurni.params.link.destination.placeholder}"),
          new ExpandableDropdownOption(1, "${wiredfurni.params.link.destination.variable}"),
        ],
        (c) => this.onKindChanged(c),
      ),
    );
    this._placeholder = r.createTextInput(new TextInputParam("", 40, null, -1, null, true, null, false));
    this._variable = r.createVariablePicker(LinkDataframeReceiveRowPreset.variableFilter);
    this._variable.window.height = this._placeholder.window.height;
    let a = this.createLabel("${wiredfurni.params.link.key}");
    let s = this.createLabel("${wiredfurni.params.link.placeholder}");
    let o = this.createLabel("${wiredfurni.params.link.capture_variable}");
    let d = Math.max(a.width, s.width, o.width) | 0;
    a.width = s.width = o.width = d;
    this._placeholderRow = r.createSimpleListView(false, [s, this._placeholder]);
    this._variableRow = r.createSimpleListView(false, [o, this._variable]);
    this._content = r.createSimpleListView(true, [
      r.createSimpleListView(false, [a, this._key, this._kind]),
      this._placeholderRow,
      this._variableRow,
    ]);
    this._section = r.createSection(
      this.localizations.getLocalizationWithParams("wiredfurni.params.link.row", "", "number", String(e + 1)),
      this._content,
    );
    this.updateKind();
  }
  createLabel(e) {
    let t = this._presetManager.createText(e, new TextParam(TextParam.MODE_STRETCH));
    t.window.y = this._presetWiredStyle.namedInputOffset;
    return t;
  }
  initialize(e, t, r, a, s) {
    this._initializing = true;
    this._key.text = e;
    this._placeholder.text = t;
    this._variableId = a;
    this._kind.selectedId = r | 0;
    this._variable.init(s, a, -20);
    this._initializing = false;
    this.updateKind();
  }
  get key() {
    return LinkDataframeCodec.normalizeKey(this._key.text);
  }
  get kind() {
    return this._kind.selectedId;
  }
  get text() {
    return this.kind === LinkDataframeCodec.PLACEHOLDER_DESTINATION ? this._placeholder.text.toLowerCase() : "";
  }
  get variableId() {
    return this.kind === LinkDataframeCodec.VARIABLE_DESTINATION && this._variable.selected != null
      ? this._variable.selected.variableId
      : this._variableId;
  }
  finalizeVariable() {
    if (this.kind === LinkDataframeCodec.VARIABLE_DESTINATION) {
      this._variableId = this._variable.finalizeSelection;
    }
  }
  get validationError() {
    let e = LinkDataframeCodec.keyError(this._key.text);
    return (
      e ??
      (this.kind === LinkDataframeCodec.PLACEHOLDER_DESTINATION
        ? LinkDataframeCodec.placeholderError(this.text)
        : this.kind !== LinkDataframeCodec.VARIABLE_DESTINATION
          ? "wiredfurni.error.link.invalid_dataframe"
          : this._variable.selected == null || !LinkDataframeReceiveRowPreset.variableFilter(this._variable.selected)
            ? "wiredfurni.error.link.invalid_capture_variable"
            : null)
    );
  }
  onKindChanged(e) {
    if (!(this._initializing || this._content == null)) {
      if (this._variable.selected != null) {
        this._variableId = this._variable.selected.variableId;
      }
      this.updateKind();
      this._onChange();
    }
  }
  updateKind() {
    this._placeholderRow.visible = this.kind === LinkDataframeCodec.PLACEHOLDER_DESTINATION;
    this._variableRow.visible = this.kind === LinkDataframeCodec.VARIABLE_DESTINATION;
    this._content.resize();
  }
  static variableFilter(e) {
    return (
      e.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM &&
      e.variableTarget === -20 &&
      e.hasValue &&
      e.canCreateAndDelete &&
      e.canWriteValue
    );
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._section.resizeToWidth(e);
  }
  get window() {
    return this._section.window;
  }
  get childPresets() {
    return [this._section];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._key =
        this._kind =
        this._placeholder =
        this._placeholderRow =
        this._variable =
        this._variableRow =
        this._content =
        this._section =
        this._onChange =
          null;
    }
  }
};
