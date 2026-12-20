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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(index, onChange, sourceOptions) {
    this._index = index | 0;
    this._onChange = onChange;
    let presetManager = this._presetManager;
    this._key = presetManager.createTextInput(new TextInputParam("", 40, null, -1, null, true, null, false));
    this._mode = presetManager.createDropdown(
      new DropdownParam(
        "",
        [
          new ExpandableDropdownOption(0, "${wiredfurni.params.link.source.number}"),
          new ExpandableDropdownOption(2, "${wiredfurni.params.link.source.variable_text}"),
          new ExpandableDropdownOption(3, "${wiredfurni.params.link.source.message}"),
        ],
        (event) => this.onModeChanged(event),
      ),
    );
    this._value = presetManager.createValueOrVariableSection(
      index,
      sourceOptions,
      "",
      -2147483648,
      2147483647,
      false,
      0,
      (wiredVariable) => this.variableSelectionFilter(wiredVariable),
    );
    let label = this.createLabel("${wiredfurni.params.link.key}");
    let valueLabel = this.createLabel("${wiredfurni.params.link.value}");
    let messageLabel = this.createLabel("${wiredfurni.params.link.message}");
    let labelWidth = Math.max(label.width, valueLabel.width, messageLabel.width) | 0;
    label.width = valueLabel.width = messageLabel.width = labelWidth;
    this._valueRow = presetManager.createSimpleListView(false, [valueLabel, this._value]);
    this._message = presetManager.createTextInput(new TextInputParam("", LinkDataframeCodec.MAX_MESSAGE_BYTES));
    this._messageRow = presetManager.createSimpleListView(false, [messageLabel, this._message]);
    this._content = presetManager.createSimpleListView(true, [
      presetManager.createSimpleListView(false, [label, this._key, this._mode]),
      this._valueRow,
      this._messageRow,
    ]);
    this._section = presetManager.createSection(
      this.localizations.getLocalizationWithParams("wiredfurni.params.link.row", "", "number", String(index + 1)),
      this._content,
    );
    this.updateMode();
  }
  createLabel(caption) {
    let text = this._presetManager.createText(caption, new TextParam(TextParam.MODE_STRETCH));
    text.window.y = this._presetWiredStyle.namedInputOffset;
    return text;
  }
  initialize(
    key,
    message,
    mode,
    literal,
    target,
    variableId,
    unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
  ) {
    this._initializing = true;
    this._key.text = key;
    this._variableId = variableId;
    this._mode.selectedId = mode === LinkDataframeCodec.NUMBER_VARIABLE ? LinkDataframeCodec.NUMBER_LITERAL : mode;
    this._value.init(
      unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
      variableId,
      target,
      mode === LinkDataframeCodec.NUMBER_VARIABLE || mode === LinkDataframeCodec.VARIABLE_TEXT
        ? ValueOrVariableSection.OPTION_VARIABLE
        : ValueOrVariableSection.OPTION_LITERAL,
      literal,
    );
    this._message.text = message;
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
  set target(target) {
    this._value.target = target | 0;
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
    let keyError = LinkDataframeCodec.keyError(this._key.text);
    return keyError != null
      ? this.localizations.getLocalization(keyError)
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
  onModeChanged(expandableDropdownOption) {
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
  variableSelectionFilter(wiredVariable) {
    return this._mode.selectedId !== LinkDataframeCodec.VARIABLE_TEXT || wiredVariable.hasTextConnector;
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
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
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
