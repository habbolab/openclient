var WiredUIEditableField = class {
  constructor(
    roomEvents,
    presets,
    parent,
    target,
    fieldKey,
    maxLength,
    isMultiline,
    onEditStart,
    onCommit,
    onStateChange,
  ) {
    this._presets = presets;
    this._parent = parent;
    this._target = target;
    this._fieldKey = fieldKey;
    this._maxLength = maxLength;
    this._isMultiline = isMultiline;
    this._onEditStart = onEditStart;
    this._onCommit = onCommit;
    this._onStateChange = onStateChange;
    this._region = roomEvents.windowManager.createWindow(
      "edit_" + this._target.name,
      "",
      WindowType.WINDOW_TYPE_REGION,
      0,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR | WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(),
    );
    this._region.mouseThreshold = 0;
    this._region.toolTipCaption = "${wired.ui.editor.edit}";
    this._region.addEventListener(WindowMouseEvent.DOUBLE_CLICK, this.onDoubleClick);
    this._region.addEventListener(WindowMouseEvent.OVER, this.onHover);
    this._region.addEventListener(WindowMouseEvent.OUT, this.onHover);
    this._region.addEventListener(WindowMouseEvent.WHEEL, this.onWheel);
    this._parent.addChild(this._region);
  }
  static {
    __name(this, "WiredUIEditableField");
  }
  _region;
  _input = null;
  _buttonUnderline = null;
  _value = "";
  _editable = true;
  _editing = false;
  _hovered = false;
  _disposed = false;
  get region() {
    return this._region;
  }
  get hovered() {
    return this._hovered;
  }
  get disposed() {
    return this._disposed;
  }
  get isButtonLabelField() {
    return this._fieldKey === "primaryButtonLabel" || this._fieldKey === "secondaryButtonLabel";
  }
  get buttonLabel() {
    return this._target.findChildByName("_BTN_TEXT");
  }
  get inputField() {
    return this._input.window.findChildByName("field");
  }
  update(value, visible) {
    this._value = value;
    this._region.visible = visible && !this._editing;
    if (!visible) {
      this._hovered = false;
    }
    let flashPoint = new FlashPoint();
    let parentPoint = new FlashPoint();
    this._target.getGlobalPosition(flashPoint);
    this._parent.getGlobalPosition(parentPoint);
    this._region.rectangle = new FlashRectangle(
      flashPoint.x - parentPoint.x,
      flashPoint.y - parentPoint.y,
      this._target.width,
      Math.max(22, this._target.height),
    );
    if (this._fieldKey === "body") {
      this._region.width = this._target.scrollableWindow.width;
    }
    if (this._editing) {
      this.layoutEditInput();
    }
  }
  onDoubleClick = __name(() => {
    if (!(!this._editable || !this._region.isEnabled())) {
      this._onEditStart();
      if (!this._input) {
        this._input = this._isMultiline
          ? this._presets.createTextArea(
              new TextAreaParam(this._region.height, -1, -1, -1, this._maxLength, "", null, null, true, true),
            )
          : this._presets.createTextInput(new TextInputParam("", this._maxLength, null, -1, null, true, null, false));
        this._parent.addChild(this._input.window);
        if (this.isButtonLabelField) {
          this.setupButtonLabelInput();
        }
        this.inputField.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onEditInputUnfocused);
        this.inputField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onKeyDown);
        this.inputField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged);
      }
      this._input.text = this.isButtonLabelField && !this._value ? this.buttonLabel.text : this._value;
      this.layoutEditInput();
      this._input.window.visible = true;
      this._parent.setChildIndex(this._input.window, this._parent.numChildren - 1);
      this._editing = true;
      this._region.visible = false;
      if (this.isButtonLabelField) {
        this.inputField.textColor = this.buttonLabel.textColor;
        this.buttonLabel.visible = false;
      } else {
        this._target.visible = false;
      }
      this.inputField.focus();
      this.inputField.setSelection(0, this.inputField.length);
    }
  }, "onDoubleClick");
  finishEditing(commit = true) {
    if (!this._editing) return;
    this._editing = false;
    let text = this._input.text;
    if (this.isButtonLabelField && !this._value && text === this.buttonLabel.text) {
      text = "";
    }
    this._input.window.visible = false;
    this.inputField.unfocus();
    this._target.visible = true;
    if (this.isButtonLabelField) {
      this.buttonLabel.visible = true;
    }
    this._region.visible = true;
    this._hovered = false;
    if (commit) {
      this._value = text;
      this._onCommit(this._fieldKey, text);
    }
    this._onStateChange();
  }
  onEditInputUnfocused = __name(() => this.finishEditing(), "onEditInputUnfocused");
  onInputChanged = __name(() => {
    if (this._editing && this.isAutoSizedTitle) {
      this.layoutEditInput();
    }
  }, "onInputChanged");
  onKeyDown = __name((event) => {
    if (
      event instanceof WindowKeyboardEvent &&
      (event.keyCode === 27 || (event.keyCode === 13 && (!this._isMultiline || event.ctrlKey)))
    ) {
      event.stopPropagation();
      this.finishEditing(event.keyCode !== 27);
    }
  }, "onKeyDown");
  onHover = __name((event) => {
    if (event instanceof WindowMouseEvent) {
      this._hovered = event.type === WindowMouseEvent.OVER;
      this._onStateChange(event);
    }
  }, "onHover");
  onWheel = __name((event) => {
    if (
      event instanceof WindowMouseEvent &&
      this._fieldKey === "body" &&
      this._target.scrollWithWheel(event.delta, false)
    ) {
      event.preventWindowOperation();
    }
  }, "onWheel");
  setupButtonLabelInput() {
    let window = this._input.window;
    let inputField = this.inputField;
    let parent = inputField.parent;
    window.setParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN, false);
    inputField.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_SCALE_CENTER, false);
    window.addChild(inputField);
    parent.visible = false;
    inputField.textStyle = this.buttonLabel.textStyle;
    inputField.autoSize = "none";
    inputField.margins.left = inputField.margins.right = inputField.margins.top = inputField.margins.bottom = 0;
    let defaultTextFormat = inputField.defaultTextFormat;
    defaultTextFormat.align = "center";
    inputField.defaultTextFormat = defaultTextFormat;
    this._buttonUnderline = this._presets.createLayout("container_view");
    this._buttonUnderline.background = true;
    this._buttonUnderline.color = (4278190080 | this._presets.wiredStyle.frameColor) >>> 0;
    window.addChild(this._buttonUnderline);
  }
  layoutEditInput() {
    if (this.isButtonLabelField) {
      this._input.window.rectangle = this._region.rectangle;
      let inputField = this.inputField;
      inputField.rectangle = new FlashRectangle(
        8,
        Math.floor((this._region.height - inputField.height) / 2),
        this._region.width - 16,
        inputField.height,
      );
      this._buttonUnderline.rectangle = new FlashRectangle(8, this._region.height - 5, this._region.width - 16, 1);
    } else {
      this._input.resizeToWidth(this.editInputWidth);
      if (this.isAutoSizedTitle && this.inputField.maxScrollH === 0) {
        this.inputField.scrollH = 0;
      }
      this._input.window.x = this._region.x;
      this._input.window.y = this._region.y - (this._fieldKey === "title" ? 4 : 0);
    }
  }
  get isAutoSizedTitle() {
    return this._fieldKey === "title" && this._target.autoSize !== "none";
  }
  get editInputWidth() {
    if (!this.isAutoSizedTitle) return this._region.width;
    let inputField = this.inputField;
    let padding = inputField.parent.width - inputField.width + inputField.margins.left + inputField.margins.right + 4;
    let desiredWidth = Math.max(this._region.width, Math.ceil(inputField.textWidth) + padding);
    let maxRight = this._parent.width - 8;
    let closeButton = this._target.tags.includes("_TITLE") ? this._parent.findChildByTag("close") : null;
    if (closeButton) {
      let flashPoint = new FlashPoint();
      let parentPoint = new FlashPoint();
      closeButton.getGlobalPosition(flashPoint);
      this._parent.getGlobalPosition(parentPoint);
      maxRight = Math.min(maxRight, flashPoint.x - parentPoint.x - 6);
    }
    return Math.min(desiredWidth, maxRight - this._region.x);
  }
  isEditInputWindow(window) {
    return this._editing && this._input.window.windowIsChild(window);
  }
  set editable(editable) {
    this._editable = editable;
    this._region.interactiveCursorDisabled = !editable;
    this._region.toolTipCaption = editable ? "${wired.ui.editor.edit}" : "";
    if (this._input) {
      WindowUtils.disableSection(this._input.window, !editable);
    }
  }
  dispose() {
    if (!this._disposed) {
      this._region.removeEventListener(WindowMouseEvent.DOUBLE_CLICK, this.onDoubleClick);
      this._region.removeEventListener(WindowMouseEvent.OVER, this.onHover);
      this._region.removeEventListener(WindowMouseEvent.OUT, this.onHover);
      this._region.removeEventListener(WindowMouseEvent.WHEEL, this.onWheel);
      this._region.dispose();
      if (this._input) {
        this.inputField.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onEditInputUnfocused);
        this.inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onKeyDown);
        this.inputField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged);
        this._input.dispose();
        this._input = null;
      }
      this._disposed = true;
    }
  }
};
