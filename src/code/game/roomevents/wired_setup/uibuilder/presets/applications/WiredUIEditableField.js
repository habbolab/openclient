var WiredUIEditableField = class {
  constructor(
    roomEvents,
    presets,
    parent,
    target,
    r89c707ffd9ff84,
    maxLength,
    r377612fc9dc732,
    r66278a62574d08,
    r7f2d88aac1c0c2,
    r71a1a3348c36b2,
  ) {
    this._presets = presets;
    this._parent = parent;
    this._target = target;
    this._r89c707ffd9ff84 = r89c707ffd9ff84;
    this._maxLength = maxLength;
    this._r377612fc9dc732 = r377612fc9dc732;
    this._r66278a62574d08 = r66278a62574d08;
    this._r7f2d88aac1c0c2 = r7f2d88aac1c0c2;
    this._r71a1a3348c36b2 = r71a1a3348c36b2;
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
  _r1fca310b3f3615 = null;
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
  get _r2fce97c03bfe7a() {
    return this._r89c707ffd9ff84 === "primaryButtonLabel" || this._r89c707ffd9ff84 === "secondaryButtonLabel";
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
    if (this._r89c707ffd9ff84 === "body") {
      this._region.width = this._target.scrollableWindow.width;
    }
    if (this._editing) {
      this._rbb5effd84a2cb1();
    }
  }
  onDoubleClick = __name(() => {
    if (!(!this._editable || !this._region.isEnabled())) {
      this._r66278a62574d08();
      if (!this._input) {
        this._input = this._r377612fc9dc732
          ? this._presets.createTextArea(
              new TextAreaParam(this._region.height, -1, -1, -1, this._maxLength, "", null, null, true, true),
            )
          : this._presets.createTextInput(new TextInputParam("", this._maxLength, null, -1, null, true, null, false));
        this._parent.addChild(this._input.window);
        if (this._r2fce97c03bfe7a) {
          this._ra0ece57ad19ce6();
        }
        this.inputField.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._r291028fc160daf);
        this.inputField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onKeyDown);
        this.inputField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged);
      }
      this._input.text = this._r2fce97c03bfe7a && !this._value ? this.buttonLabel.text : this._value;
      this._rbb5effd84a2cb1();
      this._input.window.visible = true;
      this._parent.setChildIndex(this._input.window, this._parent.numChildren - 1);
      this._editing = true;
      this._region.visible = false;
      if (this._r2fce97c03bfe7a) {
        this.inputField.textColor = this.buttonLabel.textColor;
        this.buttonLabel.visible = false;
      } else {
        this._target.visible = false;
      }
      this.inputField.focus();
      this.inputField.setSelection(0, this.inputField.length);
    }
  }, "onDoubleClick");
  _r127b7a1179c91c(commit = true) {
    if (!this._editing) return;
    this._editing = false;
    let text = this._input.text;
    if (this._r2fce97c03bfe7a && !this._value && text === this.buttonLabel.text) {
      text = "";
    }
    this._input.window.visible = false;
    this.inputField.unfocus();
    this._target.visible = true;
    if (this._r2fce97c03bfe7a) {
      this.buttonLabel.visible = true;
    }
    this._region.visible = true;
    this._hovered = false;
    if (commit) {
      this._value = text;
      this._r7f2d88aac1c0c2(this._r89c707ffd9ff84, text);
    }
    this._r71a1a3348c36b2();
  }
  _r291028fc160daf = __name(() => this._r127b7a1179c91c(), "_r291028fc160daf");
  onInputChanged = __name(() => {
    if (this._editing && this._r91abebc10b2b33) {
      this._rbb5effd84a2cb1();
    }
  }, "onInputChanged");
  onKeyDown = __name((event) => {
    if (
      event instanceof WindowKeyboardEvent &&
      (event.keyCode === 27 || (event.keyCode === 13 && (!this._r377612fc9dc732 || event.ctrlKey)))
    ) {
      event.stopPropagation();
      this._r127b7a1179c91c(event.keyCode !== 27);
    }
  }, "onKeyDown");
  onHover = __name((event) => {
    if (event instanceof WindowMouseEvent) {
      this._hovered = event.type === WindowMouseEvent.OVER;
      this._r71a1a3348c36b2(event);
    }
  }, "onHover");
  onWheel = __name((event) => {
    if (
      event instanceof WindowMouseEvent &&
      this._r89c707ffd9ff84 === "body" &&
      this._target.scrollWithWheel(event.delta, false)
    ) {
      event.preventWindowOperation();
    }
  }, "onWheel");
  _ra0ece57ad19ce6() {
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
    this._r1fca310b3f3615 = this._presets.createLayout("container_view");
    this._r1fca310b3f3615.background = true;
    this._r1fca310b3f3615.color = (4278190080 | this._presets.wiredStyle.frameColor) >>> 0;
    window.addChild(this._r1fca310b3f3615);
  }
  _rbb5effd84a2cb1() {
    if (this._r2fce97c03bfe7a) {
      this._input.window.rectangle = this._region.rectangle;
      let inputField = this.inputField;
      inputField.rectangle = new FlashRectangle(
        8,
        Math.floor((this._region.height - inputField.height) / 2),
        this._region.width - 16,
        inputField.height,
      );
      this._r1fca310b3f3615.rectangle = new FlashRectangle(8, this._region.height - 5, this._region.width - 16, 1);
    } else {
      this._input.resizeToWidth(this._r3e8d41f9a28291);
      if (this._r91abebc10b2b33 && this.inputField.maxScrollH === 0) {
        this.inputField.scrollH = 0;
      }
      this._input.window.x = this._region.x;
      this._input.window.y = this._region.y - (this._r89c707ffd9ff84 === "title" ? 4 : 0);
    }
  }
  get _r91abebc10b2b33() {
    return this._r89c707ffd9ff84 === "title" && this._target.autoSize !== "none";
  }
  get _r3e8d41f9a28291() {
    if (!this._r91abebc10b2b33) return this._region.width;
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
  _ra4e4da3dce171d(window) {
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
        this.inputField.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._r291028fc160daf);
        this.inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onKeyDown);
        this.inputField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged);
        this._input.dispose();
        this._input = null;
      }
      this._disposed = true;
    }
  }
};
