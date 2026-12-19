var FurnitureLabelView = class FurnitureLabelView {
  constructor(e, t, r, a, s) {
    this._widget = e;
    this._handler = t;
    this._roomId = a;
    this._furnitureId = s;
    this._roomId |= 0;
    this._furnitureId |= 0;
    this._window = e.windowManager.buildFromXML(
      xmlFactory(String(e.assets.getAssetByName("furniture_label_xml").content)),
    );
    if (this.input instanceof TextFieldController) {
      this.input.textField._r50f488a3218447 = false;
    }
    this.input.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged);
    this.input.addEventListener(WindowEvent.WINDOW_EVENT_FOCUS, this.onInputFocused);
    this.input.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onInputFocused);
    this.input.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUS, this.onInputUnfocused);
    this.input.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onInputUnfocused);
    this.placeholder.ignoreMouseEvents = true;
    this.updateInputSize();
    this._scaledWindow = new ScaledWindow(this._window);
    this._scaledWindow.window.visible = false;
    r.addChild(this._scaledWindow.window);
    this.updatePresentation();
  }
  static {
    __name(this, "FurnitureLabelView");
  }
  static PREVIEW_BLEND = 0.7;
  static LABEL_MARGIN_TOP = 4;
  static TEXT_FIELD_PADDING = 4;
  static BASE_GEOMETRY_SCALE = 64;
  _disposed = false;
  _window;
  _scaledWindow;
  _hasPosition = false;
  _confirmedText = "";
  _lastSubmittedText = null;
  _isOpen = false;
  _isHoveredOver = false;
  _alwaysOpen = false;
  _canModify = false;
  get disposed() {
    return this._disposed;
  }
  get roomId() {
    return this._roomId;
  }
  get isOpen() {
    return this._isOpen;
  }
  get needsPositionUpdate() {
    return this._isOpen || this._isHoveredOver || this._alwaysOpen;
  }
  setHovered(e) {
    this._isHoveredOver = e;
    this.updatePresentation();
  }
  setOpen(e) {
    if (this._isOpen !== e) {
      if (!e) {
        this.saveIfChanged();
      }
      this._isOpen = e;
      this.updatePresentation();
      if (e) {
        this._scaledWindow.window.activate();
        this.input.unfocus();
        this.input.setSelection(0, 0);
      }
    }
  }
  applyData(e, t) {
    let r = this._confirmedText;
    let a = this.input.focused && this.input.text !== r && this.input.text !== this._lastSubmittedText;
    this._confirmedText = e.text;
    this._alwaysOpen = e.alwaysOpen;
    this._canModify = t;
    this._window.color = e.bubbleColor;
    this._lastSubmittedText = null;
    if (!a || !this._canModify) {
      this.input.text = this._confirmedText;
    }
    this.updateInputSize();
    this.updatePresentation();
  }
  saveIfChanged() {
    if (!this._canModify) {
      this.input.text = this._confirmedText;
      this.updateInputSize();
      this.updatePlaceholder();
      return;
    }
    let e = this.input.text;
    if (!(e === this._confirmedText || e === this._lastSubmittedText)) {
      this._handler.saveLabel(this._furnitureId, e);
      this._lastSubmittedText = e;
    }
  }
  updatePosition(e, t, r) {
    let a = e.getRoomObjectBoundingRectangle(
      this._roomId,
      this._furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      t,
    );
    let s = e.getRoomObjectScreenLocation(
      this._roomId,
      this._furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      t,
    );
    if (a == null || s == null || r == null) {
      this._hasPosition = false;
      this._scaledWindow.window.visible = false;
      return;
    }
    a.offset(r.x, r.y);
    s.offset(r.x, r.y);
    this._scaledWindow.scale =
      (e.getRoomCanvasGeometry(this._roomId, t).scale / FurnitureLabelView.BASE_GEOMETRY_SCALE) *
      Math.abs(e.getRoomCanvasScale(this._roomId, t));
    this._scaledWindow.window.x = Math.round(s.x - this._scaledWindow.window.width / 2);
    this._scaledWindow.window.y = Math.round(
      a.top - this._scaledWindow.window.height - FurnitureLabelView.LABEL_MARGIN_TOP * this._scaledWindow.scale,
    );
    this._hasPosition = true;
    this.updatePresentation();
  }
  updatePresentation() {
    let e = this._isOpen || this._alwaysOpen;
    let t = this._isOpen || (this._alwaysOpen && (this._canModify || this.scrollbar.visible));
    this._scaledWindow.window.visible = this._hasPosition && (e || this._isHoveredOver);
    this._window.blend = e ? 1 : FurnitureLabelView.PREVIEW_BLEND;
    this._window.ignoreMouseEvents = !t;
    this.input.ignoreMouseEvents = !t;
    this._scaledWindow.window.ignoreMouseEvents = !t;
    this._scaledWindow.nativeMouseInput = t;
    this.input.editable = t && this._canModify;
    this.input.selectable = t;
    this.updatePlaceholder();
  }
  updatePlaceholder() {
    this.placeholder.visible = (this._isOpen || this._alwaysOpen) && this._canModify && this.input.text.length === 0;
  }
  updateInputSize() {
    let e = this.input;
    if (e.wordWrap) {
      e.wordWrap = false;
    }
    let t = (Math.ceil(e.textWidth) + e.margins.left + e.margins.right + FurnitureLabelView.TEXT_FIELD_PADDING) | 0;
    let r = t > e.limits.maxWidth;
    e.width = Math.max(e.limits.minWidth, Math.min(e.limits.maxWidth, t));
    if (r) {
      e.wordWrap = true;
    }
    e.scrollH = 0;
    let a = (Math.ceil(e.textHeight) + e.margins.top + e.margins.bottom + FurnitureLabelView.TEXT_FIELD_PADDING) | 0;
    e.height = Math.max(e.limits.minHeight, Math.min(e.limits.maxHeight, a));
    let s = e.textField.maxScrollV > 1;
    this.scrollbar.visible = s;
    if (!s) {
      e.scrollV = 0;
    }
  }
  onInputChanged = __name((e) => {
    this.updateInputSize();
    if (this.input.editable) {
      this.input.ensureCaretVisible();
    }
    this.updatePlaceholder();
  }, "onInputChanged");
  onInputFocused = __name((e) => {
    this.updatePlaceholder();
  }, "onInputFocused");
  onInputUnfocused = __name((e) => {
    this.saveIfChanged();
    this.updatePlaceholder();
  }, "onInputUnfocused");
  get input() {
    return this._window.findChildByName("input");
  }
  get scrollbar() {
    return this._window.findChildByName("scrollbar");
  }
  get placeholder() {
    return this._window.findChildByName("placeholder");
  }
  dispose() {
    if (!this._disposed) {
      this.input.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged);
      this.input.removeEventListener(WindowEvent.WINDOW_EVENT_FOCUS, this.onInputFocused);
      this.input.removeEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onInputFocused);
      this.input.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUS, this.onInputUnfocused);
      this.input.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onInputUnfocused);
      this._scaledWindow.dispose();
      this._scaledWindow = null;
      this._window = null;
      this._handler = null;
      this._widget = null;
      this._disposed = true;
    }
  }
};
