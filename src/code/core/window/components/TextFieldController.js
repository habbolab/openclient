var TextFieldController = class TextFieldController extends TextController {
  static {
    __name(this, "TextFieldController");
  }
  static _WORD_DELIMS = /[~%&!\\;:"',<>?#\s.\-()=\[\]{}\^_]/g;
  _etchingFilter;
  _toolTipDelay = 500;
  _toolTipCaption = "";
  _toolTipIsDynamic = false;
  _interactiveCursorDisabled = false;
  _focusCapturer = false;
  _editable = true;
  _initialized = false;
  _filters;
  _filtersChanged = false;
  _mouseCursorByState = new Map();
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    let editable = true;
    if (properties != null) {
      for (let property of properties)
        if (property.key === PropertyKeys.EDITABLE) {
          editable = property.value;
          break;
        }
    }
    if (editable) {
      param &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
      param |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    }
    this._x = rectangle.x;
    this._y = rectangle.y;
    this._modelWidth = rectangle.width;
    this._modelHeight = rectangle.height;
    this._field = this.getGraphicContext(true).getDisplayObject();
    this._field.antiAliasType = AntiAliasType.ADVANCED;
    this._field.gridFitType = GridFitType.PIXEL;
    if (editable) {
      this._field.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStageEvent);
    }
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._etchingFilter ??= new FlashDropShadowFilter(1, 90, 16777215, 1, 0, 0);
    this._filters ??= [];
    if (editable) {
      this._field.addEventListener(FlashTextEvent.TEXT_INPUT, this.onTextInputEvent);
      this._field.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDownEvent);
      this._field.addEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUpEvent);
      this._field.addEventListener(FlashEvent.CHANGE, this.onChangeEvent);
      this._field.addEventListener(FlashFocusEvent.FOCUS_IN, this.onFocusEvent);
      this._field.addEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusEvent);
      this._field.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedEvent);
    }
    this.antiAliasType = AntiAliasType.ADVANCED;
    this.gridFitType = GridFitType.PIXEL;
    this._pixelHitTestEnabled = false;
    this._initialized = true;
    this.refreshTextImage();
  }
  get focused() {
    return this._field.stage?.focus === this._field;
  }
  enable() {
    return super.enable()
      ? ((this._field.type = this._editable ? TextFieldType.INPUT : TextFieldType.DYNAMIC), true)
      : ((this._field.type = TextFieldType.DYNAMIC), false);
  }
  disable() {
    return super.disable()
      ? ((this._field.type = TextFieldType.DYNAMIC), true)
      : ((this._field.type = this._editable ? TextFieldType.INPUT : TextFieldType.DYNAMIC), false);
  }
  get editable() {
    return this._editable;
  }
  set editable(editable) {
    if (!this._editable && editable && this.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT))
      throw new Error("Editable text field needs its own graphics context");
    this._editable = editable;
    this._field.type = editable && this.isEnabled() ? TextFieldType.INPUT : TextFieldType.DYNAMIC;
  }
  get autoSize() {
    return super.autoSize;
  }
  get background() {
    return this._field.background;
  }
  get text() {
    return this._field.text;
  }
  get etchingColor() {
    return super.etchingColor;
  }
  get immediateClickMode() {
    return super.immediateClickMode;
  }
  set immediateClickMode(immediateClickMode) {
    super.immediateClickMode = immediateClickMode;
  }
  get inputTextFilter() {
    return this._field.inputTextFilter;
  }
  set inputTextFilter(inputTextFilter) {
    this._field.inputTextFilter = inputTextFilter;
  }
  get selectable() {
    return this._field.selectable;
  }
  set selectable(selectable) {
    this._field.selectable = selectable;
  }
  get displayAsPassword() {
    return this._field.displayAsPassword;
  }
  set displayAsPassword(displayAsPassword) {
    this._field.displayAsPassword = displayAsPassword;
  }
  get mouseCursorType() {
    return 0;
  }
  set mouseCursorType(mouseCursorType) {}
  get toolTipCaption() {
    return this._toolTipCaption ?? "";
  }
  set toolTipCaption(toolTipCaption) {
    this._toolTipCaption = toolTipCaption ?? "";
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? 0;
  }
  set toolTipDelay(toolTipDelay) {
    this._toolTipDelay = toolTipDelay;
  }
  get toolTipIsDynamic() {
    return this._toolTipIsDynamic ?? false;
  }
  set toolTipIsDynamic(toolTipIsDynamic) {
    this._toolTipIsDynamic = toolTipIsDynamic;
  }
  get interactiveCursorDisabled() {
    return this._interactiveCursorDisabled ?? false;
  }
  set interactiveCursorDisabled(interactiveCursorDisabled) {
    this._interactiveCursorDisabled = interactiveCursorDisabled;
  }
  get displayRaw() {
    return this._displayRaw;
  }
  set displayRaw(displayRaw) {
    this._displayRaw = displayRaw;
  }
  get selectionBeginIndex() {
    return this._field.selectionBeginIndex;
  }
  get selectionEndIndex() {
    return this._field.selectionEndIndex;
  }
  ensureCaretVisible() {
    let caretIndex = this._field.caretIndex;
    if (caretIndex < 0) return;
    let caretLine =
      caretIndex === this._field.length ? this._field.numLines : this._field.getLineIndexOfChar(caretIndex) + 1;
    if (caretLine < this._field.scrollV) {
      this._field.scrollV = caretLine;
    } else {
      if (caretLine > this._field.bottomScrollV) {
        this._field.scrollV = Math.min(
          this._field.maxScrollV,
          this._field.scrollV + caretLine - this._field.bottomScrollV,
        );
      }
    }
  }
  setMouseCursorForState(state, cursorType) {
    let previousCursorType = this._mouseCursorByState.get(state) ?? MouseCursorType.DEFAULT;
    if (cursorType === MouseCursorType.DEFAULT || cursorType === -1) {
      this._mouseCursorByState.delete(state);
    } else {
      this._mouseCursorByState.set(state, cursorType);
    }
    return previousCursorType;
  }
  getMouseCursorByState(state) {
    let cursorType = this._mouseCursorByState.get(state) ?? MouseCursorType.DEFAULT;
    return cursorType !== MouseCursorType.DEFAULT
      ? cursorType
      : !this._interactiveCursorDisabled && this.selectable && this.isEnabled()
        ? MouseCursorType.IBEAM
        : MouseCursorType.DEFAULT;
  }
  showToolTip(toolTipWindow) {
    throw new Error("Unimplemented method!");
  }
  hideToolTip() {
    throw new Error("Unimplemented method!");
  }
  set autoSize(autoSize) {
    super.autoSize = autoSize;
    this.refreshAutoSize();
  }
  set background(background) {
    this._field.background = background;
    this._background = background;
    this._fillColor = this._background ? this._fillColor | this._alphaColor : this._fillColor & 16777215;
  }
  setSelection(beginIndex, endIndex) {
    this._field.setSelection(beginIndex, endIndex);
  }
  getGraphicContext(create) {
    if (create && !this._graphics) {
      this._graphics = new GraphicContext(`GC {${this._name}}`, GraphicContext.GC_TYPE_TEXTFIELD, this.rectangle);
    }
    return this._graphics;
  }
  dispose() {
    if (!this._disposed) {
      this._context.getWindowServices().getFocusManagerService().removeFocusWindow(this);
      this._focusCapturer = false;
      if (this._field) {
        this._field.keepsFocusOnOutsideClick = false;
        if (this.focused) {
          this.unfocus();
        }
        this._field.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDownEvent);
        this._field.removeEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUpEvent);
        this._field.removeEventListener(FlashEvent.CHANGE, this.onChangeEvent);
        this._field.removeEventListener(FlashFocusEvent.FOCUS_IN, this.onFocusEvent);
        this._field.removeEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusEvent);
        this._field.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStageEvent);
        this._field.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedEvent);
      }
      super.dispose();
    }
  }
  set text(text) {
    super.text = text;
    this.refreshAutoSize();
  }
  focus() {
    let focused = super.focus();
    if (focused && this._field.stage && this._field.stage.focus !== this._field) {
      this._field.stage.focus = this._field;
    }
    return focused;
  }
  unfocus() {
    if (this._field.stage?.focus === this._field) {
      this._field.stage.focus = null;
    }
    return super.unfocus();
  }
  update(windowController, windowEvent) {
    let result = super.update(windowController, windowEvent);
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_ACTIVATED:
      case WindowMouseEvent.DOWN:
        this.focus();
        break;
      case WindowEvent.WINDOW_EVENT_RESIZED:
        if (windowController === this) {
          this._field.width = this.width;
          this._field.height = this.height;
        }
        break;
    }
    if (windowController === this) {
      InteractiveController.processInteractiveWindowEvents(this, windowEvent);
    }
    return result;
  }
  refreshAutoSize() {
    if (
      !(!this._initialized || this.autoSize === TextFieldAutoSize.NONE || !this.allowsAutoSizeRefresh()) &&
      (this._modelWidth !== this._field.width || this._modelHeight !== this._field.height)
    ) {
      let globalPosition = this._field.localToGlobal(new FlashPoint(this._field.x, this._field.y));
      let flashPoint = new FlashPoint();
      this.getGlobalPosition(flashPoint);
      let offset = new FlashPoint(globalPosition.x - flashPoint.x, globalPosition.y - flashPoint.y);
      this.setRectangle(this._x + offset.x, this._y + offset.y, this._field.width, this._field.height);
    }
  }
  allowsAutoSizeRefresh() {
    return true;
  }
  set filters(filters) {
    this._filtersChanged = true;
    this._filters = filters;
    this.updateFilters();
  }
  get filters() {
    return this._filters;
  }
  set etchingColor(etchingColor) {
    this._filtersChanged = true;
    super.etchingColor = etchingColor;
  }
  refreshTextImage(suppressResizeEvent = false) {
    let resized = false;
    this.updateFilters();
    if (this._modelWidth !== this._field.width) {
      if (this.autoSize !== TextFieldAutoSize.NONE) {
        this.width = this._field.width;
        resized = true;
      } else {
        this._field.width = this.width;
      }
    }
    if (this._modelHeight !== this._field.height) {
      if (this.autoSize !== TextFieldAutoSize.NONE) {
        this.height = this._field.height;
        resized = true;
      } else {
        this._field.height = this.height;
      }
    }
    if (!resized && !suppressResizeEvent && this._events) {
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
      this._events.dispatchEvent(windowEvent);
      windowEvent.recycle();
    }
  }
  requestChangeEvent() {
    this.onChangeEvent(null);
  }
  set localization(localization) {
    super.localization = this._displayRaw ? this._caption : localization;
  }
  getWordAt(x, y) {
    let charIndexAtPoint = this.getCharIndexAtPoint(x, y);
    let text = this._field.text;
    let wordPositions = TextFieldController.getWordPositions(text);
    let word = "";
    for (let i = 0; i < wordPositions.length; i++) {
      let wordStart = wordPositions[i];
      let wordEnd = text.length;
      if (i + 1 < wordPositions.length) {
        wordEnd = wordPositions[i + 1] - 1;
      }
      if (charIndexAtPoint >= wordStart && charIndexAtPoint <= wordEnd) {
        word = text.substring(wordStart, wordEnd);
        break;
      }
    }
    return word;
  }
  get properties() {
    let properties = InteractiveController.writeInteractiveWindowProperties(this, super.properties);
    properties.push(this.createProperty(PropertyKeys.EDITABLE, this._editable));
    properties.push(this.createProperty(PropertyKeys.FOCUS_CAPTURER, this._focusCapturer));
    properties.push(this.createProperty(PropertyKeys.SELECTABLE, this._field.selectable));
    properties.push(this.createProperty(PropertyKeys.DISPLAY_AS_PASSWORD, this._field.displayAsPassword));
    properties.push(this.createProperty(PropertyKeys.DISPLAY_RAW, this._displayRaw));
    return properties;
  }
  set properties(properties) {
    InteractiveController.readInteractiveWindowProperties(this, properties);
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.FOCUS_CAPTURER:
          this._focusCapturer = property.value;
          if (this._focusCapturer) {
            this._context.getWindowServices().getFocusManagerService().registerFocusWindow(this);
          }
          this._field.keepsFocusOnOutsideClick = this._focusCapturer;
          break;
        case PropertyKeys.SELECTABLE:
          this._field.selectable = property.value;
          break;
        case PropertyKeys.EDITABLE:
          this.editable = property.value;
          break;
        case PropertyKeys.DISPLAY_AS_PASSWORD:
          this._field.displayAsPassword = property.value;
          break;
        case PropertyKeys.DISPLAY_RAW:
          this._displayRaw = property.value;
          break;
      }
    super.properties = properties;
  }
  static getWordPositions(text) {
    let positions = [0];
    let match;
    let regExp = new RegExp(TextFieldController._WORD_DELIMS);
    for (; (match = regExp.exec(text)) != null;)
      if (match.index < text.length) {
        positions.push(match.index + 1);
      }
    return positions;
  }
  updateFilters() {
    if (this._filtersChanged)
      if (
        ((this._filtersChanged = false),
        (this._etchingFilter ??= new FlashDropShadowFilter(1, 90, 16777215, 1, 0, 0)),
        (this._filters ??= []),
        (this._etchingColor & 4278190080) !== 0)
      ) {
        this._etchingFilter.color = this._etchingColor & 16777215;
        this._etchingFilter.alpha = ((this._etchingColor >> 24) & 255) / 255;
        let filters = this._filters.slice();
        filters.push(this._etchingFilter);
        this.getGraphicContext(true).filters = filters;
      } else this.getGraphicContext(true).filters = this._filters;
  }
  hasTooManyLines(insertedText) {
    let tooMany = false;
    if (this.multiline && this.maxLines > 0 && ((tooMany = this.numLines > this.maxLines), insertedText != null)) {
      let text = this._field.text;
      let caretIndex = this._field.caretIndex;
      this._field.text = text.substring(0, caretIndex) + insertedText + text.substring(caretIndex, text.length);
      if (this.numLines > this.maxLines) {
        tooMany = true;
      }
      this._field.text = text;
    }
    return tooMany;
  }
  onTextInputEvent = __name((event) => {
    if (this.hasTooManyLines(event.text)) {
      event.preventDefault();
    }
  }, "onTextInputEvent");
  onKeyDownEvent = __name((event) => {
    try {
      this._caption = this._field.text;
      let windowEvent = WindowKeyboardEvent.allocate(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, event, this, null);
      this.update(this, windowEvent);
      if (this.disposed) return;
      for (let tracker of this._context?.inputEventTrackers ?? []) tracker.eventReceived(windowEvent, this);
      windowEvent.recycle();
    } catch (error) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }, "onKeyDownEvent");
  onKeyUpEvent = __name((event) => {
    try {
      this._caption = this._field.text;
      let windowEvent = WindowKeyboardEvent.allocate(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, event, this, null);
      this.update(this, windowEvent);
      if (this.disposed) return;
      for (let tracker of this._context?.inputEventTrackers ?? []) tracker.eventReceived(windowEvent, this);
      windowEvent.recycle();
    } catch (error) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }, "onKeyUpEvent");
  onChangeEvent = __name((event) => {
    try {
      this._caption = this._field.text;
      this.refreshAutoSize();
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHANGE, this, null);
      this.update(this, windowEvent);
      windowEvent.recycle();
    } catch (error) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }, "onChangeEvent");
  onFocusEvent = __name((event) => {
    try {
      if (event.type === FlashFocusEvent.FOCUS_IN) {
        if (!this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) {
          this.focus();
        }
      } else {
        if (event.type === FlashFocusEvent.FOCUS_OUT && this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) {
          this.unfocus();
        }
      }
    } catch (error) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }, "onFocusEvent");
  onAddedToStageEvent = __name(() => {
    if (this._focusCapturer && this._field.stage != null && this._field.stage.focus == null) {
      this.focus();
    }
  }, "onAddedToStageEvent");
  onRemovedEvent = __name((event) => {
    try {
      if (this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) {
        this.unfocus();
      }
    } catch (error) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }, "onRemovedEvent");
};
