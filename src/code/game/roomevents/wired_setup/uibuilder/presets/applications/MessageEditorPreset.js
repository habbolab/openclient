var MessageEditorPreset = class extends WiredUIPreset {
  static {
    __name(this, "MessageEditorPreset");
  }
  _param;
  _syncingText = false;
  _previewStyle;
  _previewBubbleWidth;
  _previewChatType;
  _previewUsername;
  _textFilter = null;
  _placeholderNames = [];
  _compactEditor;
  _popoutButton;
  _row;
  _popup = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(param, previewStyle, previewBubbleWidth, previewChatType, previewUsername, textFilter = null) {
    this._param = param;
    this._previewStyle = previewStyle;
    this._previewBubbleWidth = previewBubbleWidth;
    this._previewChatType = previewChatType;
    this._previewUsername = previewUsername;
    this._textFilter = textFilter;
    this._compactEditor = this._presetManager.createTextArea(param, textFilter);
    this._popoutButton = this._presetManager.createAssetButtonPreset(
      "message_editor_popout",
      "${wiredfurni.params.message_editor.open.tooltip}",
      () => this.openEditor(),
    );
    this._row = this._presetManager.createSimpleListView(false, [this._compactEditor, this._popoutButton], true);
    this._compactEditor.addChangeListener(this.onCompactTextChanged);
  }
  get text() {
    return this._compactEditor.text;
  }
  set text(text) {
    this._compactEditor.text = text;
  }
  hideEditor() {
    this._popup?.hide();
  }
  refreshPreview() {
    if (this._popup?.isOpen) {
      this._popup.refreshPreview();
    }
  }
  setTextReferences(textPlaceholders) {
    this._placeholderNames = textPlaceholders == null ? [] : textPlaceholders.placeholderNames;
    this._popup?.setTextReferences(this._placeholderNames);
  }
  openEditor() {
    if (this._popup == null) {
      this._popup = this._presetManager.createMessageEditorPopup(
        this._param.maxCharacters,
        this._param.maxLines,
        this._param.wordwrap,
        this.onPopupTextChanged,
        this._previewStyle,
        this._previewBubbleWidth,
        this._previewChatType,
        this._previewUsername,
        this._textFilter,
      );
    }
    this._popup.setTextReferences(this._placeholderNames);
    this._popup.open(this._compactEditor.text);
  }
  onCompactTextChanged = __name((text) => {
    if (!this._syncingText) {
      this._syncingText = true;
      try {
        this._popup?.syncText(text);
      } finally {
        this._syncingText = false;
      }
    }
  }, "onCompactTextChanged");
  onPopupTextChanged = __name((text) => {
    if (!this._syncingText) {
      this._syncingText = true;
      try {
        this._compactEditor.text = text;
      } finally {
        this._syncingText = false;
      }
    }
  }, "onPopupTextChanged");
  get window() {
    return this._row.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._row.resizeToWidth(width);
  }
  get childPresets() {
    return this._popup == null ? [this._row] : [this._row, this._popup];
  }
  dispose() {
    if (!this.disposed) {
      this._compactEditor.removeChangeListener(this.onCompactTextChanged);
      this.hideEditor();
      super.dispose();
      this._textFilter = null;
      this._param =
        this._previewStyle =
        this._previewBubbleWidth =
        this._previewChatType =
        this._previewUsername =
        this._placeholderNames =
        this._compactEditor =
        this._popoutButton =
        this._row =
          null;
      this._popup = null;
    }
  }
};
