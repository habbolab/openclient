var MessageEditorToolbarPreset = class MessageEditorToolbarPreset extends WiredUIPreset {
  static {
    __name(this, "MessageEditorToolbarPreset");
  }
  static REFERENCE_DROPDOWN_WIDTH = 180;
  static REFERENCE_BUTTON_SPACING = 5;
  _container;
  _onTagRequested;
  _onColorRequested;
  _onAlignRequested;
  _onPlaceholderSelected;
  _onDropdownOpenChanged;
  _placeholderDropdown;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(onTagRequested, onColorRequested, onAlignRequested, onPlaceholderSelected, onDropdownOpenChanged) {
    this._onTagRequested = onTagRequested;
    this._onColorRequested = onColorRequested;
    this._onAlignRequested = onAlignRequested;
    this._onPlaceholderSelected = onPlaceholderSelected;
    this._onDropdownOpenChanged = onDropdownOpenChanged;
    this._container = this._presetWiredStyle.createMessageEditorToolbar();
    this._container.enableLookupCache();
    this._placeholderDropdown = this._presetManager.createDropdown(
      new DropdownParam(
        "",
        [],
        (event) => this.onPlaceholderOptionSelected(event),
        "",
        MessageEditorToolbarPreset.REFERENCE_DROPDOWN_WIDTH,
      ),
    );
    this._container.addChild(this._placeholderDropdown.window);
    this.boldLabel.bold = true;
    this.italicLabel.italic = true;
    this.underlineLabel.underline = true;
    this.colorIndicator = 9115929;
    this.counter.textColor = this._presetWiredStyle.softTextColor;
    this.boldButton.toolTipCaption = "${wiredfurni.params.message_editor.bold.tooltip}";
    this.italicButton.toolTipCaption = "${wiredfurni.params.message_editor.italic.tooltip}";
    this.underlineButton.toolTipCaption = "${wiredfurni.params.message_editor.underline.tooltip}";
    this.colorButton.toolTipCaption = "${wiredfurni.params.message_editor.color.tooltip}";
    this.alignButton.caption = "${wiredfurni.params.message_editor.align}";
    this.alignButton.toolTipCaption = "${wiredfurni.params.message_editor.align.tooltip}";
    this.placeholderButton.caption = "${wiredfurni.params.message_editor.add_placeholder}";
    let defaultTextFormat = this.counter.defaultTextFormat;
    defaultTextFormat.align = TextFormatAlign.RIGHT;
    this.counter.defaultTextFormat = defaultTextFormat;
    this.layoutControls(this._container.width);
    this.boldButton.addEventListener(WindowMouseEvent.CLICK, this.onBoldClicked);
    this.italicButton.addEventListener(WindowMouseEvent.CLICK, this.onItalicClicked);
    this.underlineButton.addEventListener(WindowMouseEvent.CLICK, this.onUnderlineClicked);
    this.colorButton.addEventListener(WindowMouseEvent.CLICK, this.onColorClicked);
    this.alignButton.addEventListener(WindowMouseEvent.CLICK, this.onAlignClicked);
    this.placeholderButton.addEventListener(WindowMouseEvent.CLICK, this.onPlaceholderClicked);
    this.setTextReferences([]);
    this._placeholderDropdown.window.addEventListener(WindowEvent.WINDOW_EVENT_EXPANDED, this.onDropdownExpanded);
    this._placeholderDropdown.window.addEventListener(WindowEvent.WINDOW_EVENT_COLLAPSE, this.onDropdownCollapsed);
  }
  setTextReferences(e) {
    let t = e.map((r, a) => new ExpandableDropdownOption(a, r));
    this._placeholderDropdown.reinit(t, -1);
    if (t.length > 0) {
      this.placeholderButton.enable();
    } else {
      this.placeholderButton.disable();
    }
  }
  layoutControls(e) {
    let t = this.alignButton.width + this.placeholderButton.width + MessageEditorToolbarPreset.REFERENCE_BUTTON_SPACING;
    this.alignButton.x = (e - t) / 2;
    this.placeholderButton.x =
      this.alignButton.x + this.alignButton.width + MessageEditorToolbarPreset.REFERENCE_BUTTON_SPACING;
    this.counter.x = e - this.counter.width;
    this._placeholderDropdown.window.x =
      this.placeholderButton.x + this.placeholderButton.width - this._placeholderDropdown.window.width;
    this._placeholderDropdown.window.y = this.placeholderButton.y + this.placeholderButton.height;
    this._placeholderDropdown.visible = false;
  }
  updateCounter(e, t) {
    this.counter.text = `${e | 0}/${t | 0}`;
  }
  set colorIndicator(e) {
    this.colorLabel.textColor = e >>> 0;
  }
  get colorIndicator() {
    return this.colorLabel.textColor;
  }
  get colorButtonWindow() {
    return this.colorButton;
  }
  onBoldClicked = __name((...e) => {
    this._onTagRequested("b");
  }, "onBoldClicked");
  onItalicClicked = __name((...e) => {
    this._onTagRequested("i");
  }, "onItalicClicked");
  onUnderlineClicked = __name((...e) => {
    this._onTagRequested("u");
  }, "onUnderlineClicked");
  onColorClicked = __name((...e) => {
    this._onColorRequested();
  }, "onColorClicked");
  onAlignClicked = __name((...e) => {
    this._onAlignRequested();
  }, "onAlignClicked");
  onPlaceholderClicked = __name((...e) => {
    this._placeholderDropdown.requestOpen();
    this._placeholderDropdown.visible = false;
  }, "onPlaceholderClicked");
  onDropdownExpanded = __name((...e) => {
    this._onDropdownOpenChanged(true);
  }, "onDropdownExpanded");
  onDropdownCollapsed = __name((...e) => {
    this._onDropdownOpenChanged(false);
  }, "onDropdownCollapsed");
  onPlaceholderOptionSelected(expandableDropdownOption) {
    this._onPlaceholderSelected(expandableDropdownOption.displayString);
    this._placeholderDropdown.selectedId = -1;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    this.layoutControls(e);
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return [this._placeholderDropdown];
  }
  dispose() {
    if (!this.disposed) {
      this.boldButton.removeEventListener(WindowMouseEvent.CLICK, this.onBoldClicked);
      this.italicButton.removeEventListener(WindowMouseEvent.CLICK, this.onItalicClicked);
      this.underlineButton.removeEventListener(WindowMouseEvent.CLICK, this.onUnderlineClicked);
      this.colorButton.removeEventListener(WindowMouseEvent.CLICK, this.onColorClicked);
      this.alignButton.removeEventListener(WindowMouseEvent.CLICK, this.onAlignClicked);
      this.placeholderButton.removeEventListener(WindowMouseEvent.CLICK, this.onPlaceholderClicked);
      this._placeholderDropdown.window.removeEventListener(WindowEvent.WINDOW_EVENT_EXPANDED, this.onDropdownExpanded);
      this._placeholderDropdown.window.removeEventListener(WindowEvent.WINDOW_EVENT_COLLAPSE, this.onDropdownCollapsed);
      super.dispose();
      this._container.dispose();
      this._container =
        this._onTagRequested =
        this._onColorRequested =
        this._onAlignRequested =
        this._onPlaceholderSelected =
        this._onDropdownOpenChanged =
        this._placeholderDropdown =
          null;
    }
  }
  get boldButton() {
    return this._container.findChildByName("bold_button");
  }
  get italicButton() {
    return this._container.findChildByName("italic_button");
  }
  get underlineButton() {
    return this._container.findChildByName("underline_button");
  }
  get colorButton() {
    return this._container.findChildByName("color_button");
  }
  get alignButton() {
    return this._container.findChildByName("align_button");
  }
  get placeholderButton() {
    return this._container.findChildByName("placeholder_button");
  }
  get boldLabel() {
    return this._container.findChildByName("bold_label");
  }
  get italicLabel() {
    return this._container.findChildByName("italic_label");
  }
  get underlineLabel() {
    return this._container.findChildByName("underline_label");
  }
  get colorLabel() {
    return this._container.findChildByName("color_label");
  }
  get counter() {
    return this._container.findChildByName("counter");
  }
};
