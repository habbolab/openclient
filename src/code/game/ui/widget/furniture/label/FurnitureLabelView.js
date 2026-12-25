var FurnitureLabelView = class FurnitureLabelView {
  constructor(widget, handler, parentContainer, roomId, furnitureId) {
    this._widget = widget;
    this._handler = handler;
    this._roomId = roomId;
    this._furnitureId = furnitureId;
    this._roomId |= 0;
    this._furnitureId |= 0;
    this._window = widget.windowManager.buildFromXML(
      xmlFactory(String(widget.assets.getAssetByName("furniture_label_xml").content)),
    );
    if (this.input instanceof TextFieldController) {
      this.input.textField._isKeyboardFocusable = false;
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
    parentContainer.addChild(this._scaledWindow.window);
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
  setHovered(isHoveredOver) {
    this._isHoveredOver = isHoveredOver;
    this.updatePresentation();
  }
  setOpen(isOpen) {
    if (this._isOpen !== isOpen) {
      if (!isOpen) {
        this.saveIfChanged();
      }
      this._isOpen = isOpen;
      this.updatePresentation();
      if (isOpen) {
        this._scaledWindow.window.activate();
        this.input.unfocus();
        this.input.setSelection(0, 0);
      }
    }
  }
  applyData(furnitureLabelData, canModify) {
    let confirmedText = this._confirmedText;
    let hasUnsavedEdit =
      this.input.focused && this.input.text !== confirmedText && this.input.text !== this._lastSubmittedText;
    this._confirmedText = furnitureLabelData.text;
    this._alwaysOpen = furnitureLabelData.alwaysOpen;
    this._canModify = canModify;
    this._window.color = furnitureLabelData.bubbleColor;
    this._lastSubmittedText = null;
    if (!hasUnsavedEdit || !this._canModify) {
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
    let text = this.input.text;
    if (!(text === this._confirmedText || text === this._lastSubmittedText)) {
      this._handler.saveLabel(this._furnitureId, text);
      this._lastSubmittedText = text;
    }
  }
  updatePosition(roomEngine, canvasId, viewRect) {
    let roomObjectBoundingRectangle = roomEngine.getRoomObjectBoundingRectangle(
      this._roomId,
      this._furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      canvasId,
    );
    let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
      this._roomId,
      this._furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      canvasId,
    );
    if (roomObjectBoundingRectangle == null || roomObjectScreenLocation == null || viewRect == null) {
      this._hasPosition = false;
      this._scaledWindow.window.visible = false;
      return;
    }
    roomObjectBoundingRectangle.offset(viewRect.x, viewRect.y);
    roomObjectScreenLocation.offset(viewRect.x, viewRect.y);
    this._scaledWindow.scale =
      (roomEngine.getRoomCanvasGeometry(this._roomId, canvasId).scale / FurnitureLabelView.BASE_GEOMETRY_SCALE) *
      Math.abs(roomEngine.getRoomCanvasScale(this._roomId, canvasId));
    this._scaledWindow.window.x = Math.round(roomObjectScreenLocation.x - this._scaledWindow.window.width / 2);
    this._scaledWindow.window.y = Math.round(
      roomObjectBoundingRectangle.top -
        this._scaledWindow.window.height -
        FurnitureLabelView.LABEL_MARGIN_TOP * this._scaledWindow.scale,
    );
    this._hasPosition = true;
    this.updatePresentation();
  }
  updatePresentation() {
    let isOpen = this._isOpen || this._alwaysOpen;
    let isInteractive = this._isOpen || (this._alwaysOpen && (this._canModify || this.scrollbar.visible));
    this._scaledWindow.window.visible = this._hasPosition && (isOpen || this._isHoveredOver);
    this._window.blend = isOpen ? 1 : FurnitureLabelView.PREVIEW_BLEND;
    this._window.ignoreMouseEvents = !isInteractive;
    this.input.ignoreMouseEvents = !isInteractive;
    this._scaledWindow.window.ignoreMouseEvents = !isInteractive;
    this._scaledWindow.nativeMouseInput = isInteractive;
    this.input.editable = isInteractive && this._canModify;
    this.input.selectable = isInteractive;
    this.updatePlaceholder();
  }
  updatePlaceholder() {
    this.placeholder.visible = (this._isOpen || this._alwaysOpen) && this._canModify && this.input.text.length === 0;
  }
  updateInputSize() {
    let input = this.input;
    if (input.wordWrap) {
      input.wordWrap = false;
    }
    let contentWidth =
      (Math.ceil(input.textWidth) + input.margins.left + input.margins.right + FurnitureLabelView.TEXT_FIELD_PADDING) |
      0;
    let exceedsMaxWidth = contentWidth > input.limits.maxWidth;
    input.width = Math.max(input.limits.minWidth, Math.min(input.limits.maxWidth, contentWidth));
    if (exceedsMaxWidth) {
      input.wordWrap = true;
    }
    input.scrollH = 0;
    let contentHeight =
      (Math.ceil(input.textHeight) + input.margins.top + input.margins.bottom + FurnitureLabelView.TEXT_FIELD_PADDING) |
      0;
    input.height = Math.max(input.limits.minHeight, Math.min(input.limits.maxHeight, contentHeight));
    let hasOverflow = input.textField.maxScrollV > 1;
    this.scrollbar.visible = hasOverflow;
    if (!hasOverflow) {
      input.scrollV = 0;
    }
  }
  onInputChanged = __name((event) => {
    this.updateInputSize();
    if (this.input.editable) {
      this.input.ensureCaretVisible();
    }
    this.updatePlaceholder();
  }, "onInputChanged");
  onInputFocused = __name((event) => {
    this.updatePlaceholder();
  }, "onInputFocused");
  onInputUnfocused = __name((event) => {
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
