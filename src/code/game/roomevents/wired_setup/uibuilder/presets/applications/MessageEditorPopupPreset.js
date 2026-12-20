var MessageEditorPopupPreset = class MessageEditorPopupPreset extends WiredUIPreset {
  static {
    __name(this, "MessageEditorPopupPreset");
  }
  static WIDTH = 700;
  static EDITOR_HEIGHT = 140;
  static DESKTOP_WINDOW_LAYER = 1;
  _onTextChanged;
  _previewStyle;
  _previewBubbleWidth;
  _previewChatType;
  _previewUsername;
  _syncingText = false;
  _centeredOnce = false;
  _swatchHovered = false;
  _referenceDropdownOpen = false;
  _editor;
  _toolbar;
  _palette;
  _preview;
  _list;
  _content;
  _frame;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(
    maxCharacters,
    maxLines,
    wordwrap,
    onTextChanged,
    previewStyle,
    previewBubbleWidth,
    previewChatType,
    previewUsername,
    textFilter,
  ) {
    this._onTextChanged = onTextChanged;
    this._previewStyle = previewStyle;
    this._previewBubbleWidth = previewBubbleWidth;
    this._previewChatType = previewChatType;
    this._previewUsername = previewUsername;
    let presetManager = this._presetManager;
    this._editor = presetManager.createTextArea(
      new TextAreaParam(
        MessageEditorPopupPreset.EDITOR_HEIGHT,
        -1,
        maxLines | 0,
        -1,
        maxCharacters | 0,
        "",
        null,
        null,
        true,
        !!wordwrap,
      ),
      textFilter,
    );
    this._toolbar = presetManager.createMessageEditorToolbar(
      (event) => this.onTagRequested(event),
      () => this.onColorRequested(),
      () => this.onAlign(),
      (event) => this.onPlaceholderSelected(event),
      (event) => this.onReferenceDropdownOpenChanged(event),
    );
    this._palette = presetManager.createMessageEditorPalette(
      (tagName, rgb) => this.onColorSelected(tagName, rgb),
      (event) => this.onSwatchHoverChanged(event),
    );
    this._preview = presetManager.createMessageEditorPreview();
    this._list = presetManager.createSimpleListView(true, [this._toolbar, this._editor, this._preview]);
    this._list.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._content = presetManager.createPaddedContainerPreset(this._list, 8, 8, 8, 8);
    this._frame = presetManager.createFramePreset([this._content], () => this.hide());
    this._frame.title = this.loc("wiredfurni.params.message_editor.title");
    this._frame.resizeToWidth(MessageEditorPopupPreset.WIDTH);
    this.frameContent.addChild(this._palette.window);
    this._frame.window.visible = false;
    this._editor.addChangeListener(this.onEditorTextChanged);
    this._toolbar.updateCounter(this._editor.currentLength, this._editor.maxCharacters);
  }
  open(text) {
    this.syncText(text);
    this.refreshPreview();
    if (this._frame.window.parent == null) {
      this._roomEvents.windowManager
        .getDesktop(MessageEditorPopupPreset.DESKTOP_WINDOW_LAYER)
        .addChild(this._frame.window);
    }
    this._frame.window.visible = true;
    if (!this._centeredOnce) {
      this._frame.window.center();
      this._centeredOnce = true;
    }
    this._frame.window.activate();
  }
  syncText(text) {
    this._syncingText = true;
    try {
      this._editor.text = text;
    } finally {
      this._syncingText = false;
    }
    this._toolbar.updateCounter(this._editor.currentLength, this._editor.maxCharacters);
  }
  setTextReferences(placeholderNames) {
    this._toolbar.setTextReferences(placeholderNames);
  }
  hide() {
    this._palette.hide();
    if (this._frame.window.parent != null) {
      this._roomEvents.windowManager
        .getDesktop(MessageEditorPopupPreset.DESKTOP_WINDOW_LAYER)
        .removeChild(this._frame.window);
    }
    this._frame.window.visible = false;
  }
  get isOpen() {
    return this._frame.window.parent != null && this._frame.window.visible;
  }
  refreshPreview() {
    this._preview.update(
      this._editor.text,
      this._previewUsername(),
      this._previewStyle() | 0,
      this._previewChatType() | 0,
      this._previewBubbleWidth() | 0,
    );
  }
  onEditorTextChanged = __name((text) => {
    this._toolbar.updateCounter(this._editor.currentLength, this._editor.maxCharacters);
    if (this.isOpen) {
      this.refreshPreview();
    }
    if (!this._syncingText) {
      this._onTextChanged(text);
    }
  }, "onEditorTextChanged");
  onTagRequested(event) {
    this.applyTag(event);
  }
  onColorRequested() {
    if (this._palette.isOpen) {
      this._palette.hide();
      return;
    }
    let flashPoint = new FlashPoint();
    let contentPoint = new FlashPoint();
    this._toolbar.colorButtonWindow.getGlobalPosition(flashPoint);
    this.frameContent.getGlobalPosition(contentPoint);
    this._palette.window.x = flashPoint.x - contentPoint.x;
    this._palette.window.y = flashPoint.y - contentPoint.y + this._toolbar.colorButtonWindow.height;
    this._palette.toggle();
  }
  onColorSelected(tagName, rgb) {
    if (this.applyTag(tagName)) {
      this._toolbar.colorIndicator = rgb;
    }
  }
  onAlign() {
    this._editor.insertText("[a]");
    this._editor.focus();
  }
  onPlaceholderSelected(event) {
    this._editor.insertText(`$(${event})`);
    this._editor.focus();
  }
  onSwatchHoverChanged(event) {
    this._swatchHovered = !!event;
    this.updateEditorSelectable();
  }
  onReferenceDropdownOpenChanged(event) {
    this._referenceDropdownOpen = !!event;
    this.updateEditorSelectable();
  }
  updateEditorSelectable() {
    this._editor.selectable = !this._swatchHovered && !this._referenceDropdownOpen;
  }
  applyTag(tag) {
    let wrapped = this._editor.wrapSelection(`[${tag}]`, `[/${tag}]`);
    this._editor.focus();
    return wrapped;
  }
  get window() {
    return this._frame.window;
  }
  get childPresets() {
    return [this._frame, this._palette];
  }
  dispose() {
    if (!this.disposed) {
      this.hide();
      this._editor.removeChangeListener(this.onEditorTextChanged);
      this._onTextChanged =
        this._previewStyle =
        this._previewBubbleWidth =
        this._previewChatType =
        this._previewUsername =
          null;
      this.frameContent.removeChild(this._palette.window);
      super.dispose();
      this._editor = this._toolbar = this._palette = this._preview = this._list = this._content = this._frame = null;
    }
  }
  get frameContent() {
    return this._frame.window.content;
  }
};
