var LinkDataframeSendRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "LinkDataframeSendRowPreset");
  }
  _key;
  _mode;
  _value;
  _valueRow;
  _index = 0;
  _message;
  _messageRow;
  _content;
  _section;
  _variableId = null;
  _onChange;
  _initializing = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r) {
    this._index = e | 0;
    this._onChange = t;
    let a = this._presetManager;
    this._key = a.createTextInput(new TextInputParam("", 40, null, -1, null, true, null, false));
    this._mode = a.createDropdown(
      new DropdownParam(
        "",
        [
          new ExpandableDropdownOption(0, "${wiredfurni.params.link.source.number}"),
          new ExpandableDropdownOption(2, "${wiredfurni.params.link.source.variable_text}"),
          new ExpandableDropdownOption(3, "${wiredfurni.params.link.source.message}"),
        ],
        (f) => this.onModeChanged(f),
      ),
    );
    this._value = a.createValueOrVariableSection(e, r, "", -2147483648, 2147483647, false, 0, (f) =>
      this.variableSelectionFilter(f),
    );
    let s = this.createLabel("${wiredfurni.params.link.key}");
    let o = this.createLabel("${wiredfurni.params.link.value}");
    let d = this.createLabel("${wiredfurni.params.link.message}");
    let c = Math.max(s.width, o.width, d.width) | 0;
    s.width = o.width = d.width = c;
    this._valueRow = a.createSimpleListView(false, [o, this._value]);
    this._message = a.createTextInput(new TextInputParam("", LinkDataframeCodec.MAX_MESSAGE_BYTES));
    this._messageRow = a.createSimpleListView(false, [d, this._message]);
    this._content = a.createSimpleListView(true, [
      a.createSimpleListView(false, [s, this._key, this._mode]),
      this._valueRow,
      this._messageRow,
    ]);
    this._section = a.createSection(
      this.localizations.getLocalizationWithParams("wiredfurni.params.link.row", "", "number", String(e + 1)),
      this._content,
    );
    this.updateMode();
  }
  createLabel(e) {
    let t = this._presetManager.createText(e, new TextParam(TextParam.MODE_STRETCH));
    t.window.y = this._presetWiredStyle.namedInputOffset;
    return t;
  }
  initialize(e, t, r, a, s, o, d) {
    this._initializing = true;
    this._key.text = e;
    this._variableId = o;
    this._mode.selectedId = r === LinkDataframeCodec.NUMBER_VARIABLE ? LinkDataframeCodec.NUMBER_LITERAL : r;
    this._value.init(
      d,
      o,
      s,
      r === LinkDataframeCodec.NUMBER_VARIABLE || r === LinkDataframeCodec.VARIABLE_TEXT
        ? ValueOrVariableSection.OPTION_VARIABLE
        : ValueOrVariableSection.OPTION_LITERAL,
      a,
    );
    this._message.text = t;
    this._initializing = false;
    this.updateMode();
  }
  onEditInitialized() {
    this._value.onEditInitialized();
  }
  hideDetachedWindows() {
    this._value.hideDetachedWindows();
  }
  get key() {
    return LinkDataframeCodec.normalizeKey(this._key.text);
  }
  get mode() {
    return this._mode.selectedId === LinkDataframeCodec.NUMBER_LITERAL
      ? this._value.option === ValueOrVariableSection.OPTION_VARIABLE
        ? LinkDataframeCodec.NUMBER_VARIABLE
        : LinkDataframeCodec.NUMBER_LITERAL
      : this._mode.selectedId;
  }
  get target() {
    return this._value.target;
  }
  set target(e) {
    this._value.target = e | 0;
  }
  get text() {
    return this.mode === LinkDataframeCodec.CUSTOM_MESSAGE ? this._message.text : "";
  }
  get literal() {
    return this._value.numberValue;
  }
  isSourcePickingDisabled() {
    return this._value.isSourcePickingDisabled();
  }
  get variableId() {
    return this.mode === LinkDataframeCodec.VARIABLE_TEXT && this._value.isEmpty
      ? WiredVariable.NO_VARIABLE_ID
      : this._value.selected == null
        ? this._variableId
        : this._value.selected.variableId;
  }
  finalizeVariable() {
    if (this.mode === LinkDataframeCodec.NUMBER_VARIABLE || this.mode === LinkDataframeCodec.VARIABLE_TEXT) {
      this._variableId = this._value.finalizeSelection;
    }
  }
  get validationError() {
    let e = LinkDataframeCodec.keyError(this._key.text);
    return e != null
      ? this.localizations.getLocalization(e)
      : this.mode < 0 || this.mode > 3 || !LinkDataframeCodec.isTarget(this.target)
        ? this.localizations.getLocalization("wiredfurni.error.link.invalid_dataframe")
        : this.mode === LinkDataframeCodec.CUSTOM_MESSAGE &&
            LinkDataframeCodec.utf8Length(this._message.text) > LinkDataframeCodec.MAX_MESSAGE_BYTES
          ? this.localizations.getLocalizationWithParams(
              "wiredfurni.error.too_much_text",
              "",
              "limit",
              String(LinkDataframeCodec.MAX_MESSAGE_BYTES),
            )
          : this.mode === LinkDataframeCodec.CUSTOM_MESSAGE ||
              (this.mode === LinkDataframeCodec.VARIABLE_TEXT && this._value.isEmpty)
            ? null
            : this._value.validationError != null
              ? this._value.validationError
              : (this.mode === LinkDataframeCodec.NUMBER_VARIABLE || this.mode === LinkDataframeCodec.VARIABLE_TEXT) &&
                  (this._value.option !== ValueOrVariableSection.OPTION_VARIABLE ||
                    this._value.selected == null ||
                    !this._value.selected.hasValue ||
                    this._value.selected.variableTarget !== this.target)
                ? this.localizations.getLocalization("wiredfurni.params.link.select_source_variable")
                : null;
  }
  onModeChanged(e) {
    if (!(this._initializing || this._content == null)) {
      this.hideDetachedWindows();
      if (this._value.variableOnlyOrEmpty && this._value.isEmpty) {
        this._variableId = WiredVariable.NO_VARIABLE_ID;
      } else {
        if (this._value.selected != null) {
          this._variableId = this._value.selected.variableId;
        }
      }
      this.updateMode();
      if (this.mode !== LinkDataframeCodec.CUSTOM_MESSAGE && this._value.validationError != null) {
        this._value.text = this.mode === LinkDataframeCodec.VARIABLE_TEXT ? "" : "0";
      }
      this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, this._index);
      this._onChange();
    }
  }
  variableSelectionFilter(e) {
    return this._mode.selectedId !== LinkDataframeCodec.VARIABLE_TEXT || e.hasTextConnector;
  }
  updateMode() {
    this._value.variableOnlyOrEmpty = this.mode === LinkDataframeCodec.VARIABLE_TEXT;
    this._valueRow.visible = this.mode !== LinkDataframeCodec.CUSTOM_MESSAGE;
    this._messageRow.visible = this.mode === LinkDataframeCodec.CUSTOM_MESSAGE;
    if (!this._valueRow.visible) {
      this._value.hideDetachedWindows();
    }
    this._content.resize();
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
      this.hideDetachedWindows();
      super.dispose();
      this._key =
        this._mode =
        this._value =
        this._valueRow =
        this._message =
        this._messageRow =
        this._content =
        this._section =
        this._onChange =
          null;
    }
  }
};
